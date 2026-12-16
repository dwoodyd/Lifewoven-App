import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as React from "react";
import type { ReactElement } from "react";

const mocks = vi.hoisted(() => ({
  user: { id: 1 } as { id: number } | null,
  data: undefined as undefined | {
    hasAccess: boolean;
    access: { expiresAt: Date; expired: boolean } | null;
  },
  effects: [] as Array<() => unknown>,
  open: false,
  setOpen: vi.fn(),
  query: vi.fn(),
  claim: vi.fn(),
  navigate: vi.fn(),
  invalidate: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  useEffect: (effect: () => unknown) => mocks.effects.push(effect),
  useRef: (value: unknown) => ({ current: value }),
  useState: () => [mocks.open, mocks.setOpen],
}));
vi.mock("../client/src/_core/hooks/useAuth", () => ({
  useAuth: () => ({ user: mocks.user }),
}));
vi.mock("../client/src/lib/trpc", () => ({
  trpc: {
    useUtils: () => ({
      beta: { myAccess: { invalidate: mocks.invalidate } },
      store: {
        getAccess: { invalidate: mocks.invalidate },
        getProducts: { invalidate: mocks.invalidate },
      },
      auth: { me: { invalidate: mocks.invalidate } },
    }),
    beta: {
      myAccess: { useQuery: mocks.query },
      claimFreeAccess: {
        useMutation: () => ({ mutate: mocks.claim, isPending: false }),
      },
    },
  },
}));
vi.mock("wouter", () => ({ useLocation: () => ["/dashboard", mocks.navigate] }));
vi.mock("../client/src/components/ui/button", () => ({ Button: "button" }));

import { useBetaAccess } from "../client/src/hooks/useBetaAccess";
import { BetaExpiredModal } from "../client/src/components/BetaExpiredModal";

const NOW = new Date("2026-12-16T03:00:00.000Z");
const DAY = 86_400_000;

function setAccess(hasAccess: boolean, expiresInMs: number | null, expired = false) {
  mocks.data = {
    hasAccess,
    access: expiresInMs === null ? null : {
      expiresAt: new Date(NOW.getTime() + expiresInMs),
      expired,
    },
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
  mocks.user = { id: 1 };
  mocks.data = undefined;
  mocks.open = false;
  mocks.effects = [];
  mocks.query.mockImplementation(() => ({ data: mocks.data, isLoading: false }));
  mocks.setOpen.mockImplementation((value: boolean) => { mocks.open = value; });
  vi.stubGlobal("React", React);
  vi.stubGlobal("sessionStorage", {
    getItem: vi.fn().mockReturnValue(null),
    setItem: vi.fn(),
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("beta hook countdown is presentation, not an entitlement gate", () => {
  it("does not label an exempt owner/admin without a beta row as 0d beta", () => {
    setAccess(true, null);
    expect(useBetaAccess()).toMatchObject({ hasAccess: true, isExpired: false, daysLeft: null });
  });

  it.each([
    [DAY + 1, 2],
    [DAY, 1],
    [1, 1],
  ])("rounds a positive remainder of %i ms up to %i days", (remaining, daysLeft) => {
    setAccess(true, remaining);
    expect(useBetaAccess()).toMatchObject({ hasAccess: true, isExpired: false, daysLeft });
  });

  it.each([0, -1, -DAY])("never shows zero or negative days for stale active data (%i ms)", remaining => {
    setAccess(true, remaining);
    // Only the server may revoke access; a local countdown never revokes it.
    expect(useBetaAccess()).toMatchObject({ hasAccess: true, isExpired: false, daysLeft: null });
  });

  it("shows the reminder for an expired Explorer, without creating a new window", () => {
    setAccess(false, -1, true);
    expect(useBetaAccess()).toMatchObject({ hasAccess: false, isExpired: true, daysLeft: null });
  });

  it("does not tell paid/admin members their access ended because an old beta expired", () => {
    setAccess(true, -DAY, true);
    expect(useBetaAccess()).toMatchObject({ hasAccess: true, isExpired: false, daysLeft: null });
  });

  it("does not invent expiry while the status is absent/loading", () => {
    expect(useBetaAccess()).toMatchObject({ hasAccess: false, isExpired: false, daysLeft: null });
  });

  it("ignores cached beta data after sign-out and disables the authenticated query", () => {
    setAccess(false, -DAY, true);
    mocks.user = null;
    expect(useBetaAccess()).toMatchObject({ hasAccess: false, isExpired: false, access: null, daysLeft: null });
    expect(mocks.query).toHaveBeenCalledWith(undefined, expect.objectContaining({ enabled: false }));
  });

  it("preserves the existing query cache timing without adding write-capable polling", () => {
    useBetaAccess();
    expect(mocks.query).toHaveBeenCalledWith(undefined, { enabled: true, staleTime: 60_000 });
  });
});

describe("beta reminder remains dismissible and follows current access", () => {
  it("opens for a genuinely expired member", () => {
    setAccess(false, -DAY, true);
    expect(BetaExpiredModal()).toBeNull();
    mocks.effects.forEach(effect => effect());
    expect(mocks.open).toBe(true);
    expect(BetaExpiredModal()).not.toBeNull();
  });

  it("hides immediately after upgrading, even if the modal was open", () => {
    setAccess(true, -DAY, true);
    mocks.open = true;
    expect(BetaExpiredModal()).toBeNull();
    mocks.effects.forEach(effect => effect());
    expect(mocks.open).toBe(false);
  });

  it("hides an open reminder immediately after sign-out", () => {
    setAccess(false, -DAY, true);
    mocks.user = null;
    mocks.open = true;
    expect(BetaExpiredModal()).toBeNull();
    mocks.effects.forEach(effect => effect());
    expect(mocks.open).toBe(false);
  });

  it("honors the existing session dismissal", () => {
    setAccess(false, -DAY, true);
    vi.mocked(sessionStorage.getItem).mockReturnValue("1");
    BetaExpiredModal();
    mocks.effects.forEach(effect => effect());
    expect(mocks.open).toBe(false);
  });

  it("allows dismissal through the backdrop without navigating or changing access", () => {
    setAccess(false, -DAY, true);
    mocks.open = true;
    const modal = BetaExpiredModal() as ReactElement<{ children: ReactElement[] }>;
    const backdrop = modal.props.children[0] as ReactElement<{ onClick: () => void }>;
    backdrop.props.onClick();
    expect(sessionStorage.setItem).toHaveBeenCalledWith("lifewoven_beta_expired_dismissed", "1");
    expect(mocks.open).toBe(false);
    expect(mocks.navigate).not.toHaveBeenCalled();
    expect(useBetaAccess().hasAccess).toBe(false);
  });
});
