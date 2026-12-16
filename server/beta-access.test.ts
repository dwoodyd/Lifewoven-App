import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const mocks = vi.hoisted(() => ({
  getDb: vi.fn(),
  notifyOwner: vi.fn(),
  sendBetaInviteEmail: vi.fn(),
}));
vi.mock("./db", () => ({ getDb: mocks.getDb }));
vi.mock("./_core/notification", () => ({ notifyOwner: mocks.notifyOwner }));
vi.mock("./email", () => ({ sendBetaInviteEmail: mocks.sendBetaInviteEmail }));

import { betaRouter, getBetaAccess, hasBetaOrPaidAccess } from "./routers/beta";
import { storeRouter } from "./routers/store";

const NOW = new Date("2026-12-16T03:00:00.000Z");
const DAY = 86_400_000;
const explorer = { role: "user", membershipTier: "explorer" };

function access(expiresInMs: number) {
  return {
    id: 7, userId: 1, betaCodeId: null, source: "free_beta",
    activatedAt: new Date(NOW.getTime() - 30 * DAY),
    expiresAt: new Date(NOW.getTime() + expiresInMs), notifiedAt: null,
  };
}

function context(role = "user", tier = "explorer"): TrpcContext {
  return {
    user: { id: 1, role, membershipTier: tier } as NonNullable<TrpcContext["user"]>,
    req: {} as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

// All database and outbound integrations are mocked. Any unexpected query fails.
function database(results: unknown[][]) {
  const queued = [...results];
  const where = vi.fn().mockResolvedValue(undefined);
  const set = vi.fn(() => ({ where }));
  const db = {
    select: vi.fn(() => ({
      from: () => ({
        where: () => ({
          limit: () => {
            if (!queued.length) throw new Error("Unexpected beta test query");
            return Promise.resolve(queued.shift());
          },
        }),
      }),
    })),
    insert: vi.fn(() => { throw new Error("Unexpected beta insert"); }),
    update: vi.fn(() => ({ set })),
    delete: vi.fn(() => { throw new Error("Unexpected beta delete"); }),
  };
  mocks.getDb.mockResolvedValue(db);
  return { db, set };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});
afterEach(() => vi.useRealTimers());

describe("actual beta deadline (stored timestamp, not the rounded badge)", () => {
  it.each([
    [1, false],
    [0, false],
    [-1, true],
  ])("preserves the existing strict expiry comparison at %i ms", async (remaining, expired) => {
    database([[access(remaining)]]);
    expect(await getBetaAccess(1)).toMatchObject({ expired });
  });

  it("returns no beta record for a missing row", async () => {
    database([[]]);
    expect(await getBetaAccess(1)).toBeNull();
  });
});

describe("beta access gates preserve finite free-to-paid policy", () => {
  it("denies beta-only features to an expired Explorer without extending or writing", async () => {
    const { db } = database([[explorer], [explorer], [access(-1)]]);
    expect(await hasBetaOrPaidAccess(1)).toBe(false);
    expect(db.insert).not.toHaveBeenCalled();
    expect(db.update).not.toHaveBeenCalled();
  });

  it("refuses to renew an expired free window on the bootstrap mutation", async () => {
    const { db } = database([[explorer], [access(-DAY)]]);
    const result = await betaRouter.createCaller(context()).claimFreeAccess();
    expect(result).toMatchObject({ granted: false, reason: "expired" });
    expect(result.expiresAt).toEqual(access(-DAY).expiresAt);
    expect(db.insert).not.toHaveBeenCalled();
    expect(db.update).not.toHaveBeenCalled();
  });

  it("keeps active beta access without changing its deadline", async () => {
    const beta = access(1);
    const { db, set } = database([[explorer], [explorer], [beta]]);
    expect(await hasBetaOrPaidAccess(1)).toBe(true);
    expect(db.insert).not.toHaveBeenCalled();
    // Existing policy mirrors this same deadline onto the user, never extends it.
    expect(set).toHaveBeenCalledWith(expect.objectContaining({ betaEndDate: beta.expiresAt }));
  });

  it.each([
    ["admin", "explorer"],
    ["user", "seeker"],
    ["user", "oracle"],
  ])("retains %s/%s access independently of a beta record", async (role, membershipTier) => {
    const { db } = database([[{ role, membershipTier }]]);
    expect(await hasBetaOrPaidAccess(1)).toBe(true);
    expect(db.select).toHaveBeenCalledTimes(1);
    expect(db.insert).not.toHaveBeenCalled();
    expect(db.update).not.toHaveBeenCalled();
  });

  it("reports an expired historical beta alongside retained admin access", async () => {
    const { db } = database([[access(-DAY)], [{ role: "admin", membershipTier: "explorer" }]]);
    expect(await betaRouter.createCaller(context("admin")).myAccess()).toMatchObject({
      hasAccess: true, access: { expired: true },
    });
    expect(db.update).not.toHaveBeenCalled();
  });

  it("still requires authentication for beta status", async () => {
    const { db } = database([]);
    await expect(betaRouter.createCaller({ ...context(), user: null }).myAccess())
      .rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(db.select).not.toHaveBeenCalled();
  });
});

describe("store expiry falls back to existing paid/admin entitlements", () => {
  it.each([
    ["user", "explorer", "standalone"],
    ["user", "seeker", "discount"],
    ["user", "oracle", "library"],
    ["admin", "explorer", "library"],
  ])("expired beta keeps %s/%s at %s", async (role, tier, level) => {
    const { db } = database([[access(-DAY)]]);
    const result = await storeRouter.createCaller(context(role, tier)).getAccess();
    expect(result).toMatchObject({ level, isBetaMember: false });
    expect(db.insert).not.toHaveBeenCalled();
    expect(db.update).not.toHaveBeenCalled();
  });

  it("includes the library only while an Explorer's beta is active", async () => {
    database([[access(1)]]);
    expect(await storeRouter.createCaller(context()).getAccess()).toMatchObject({
      level: "library", isBetaMember: true,
    });
  });
});
