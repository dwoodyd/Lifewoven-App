import { afterEach, describe, expect, it, vi } from "vitest";
import { getLoginUrl } from "../client/src/const";

afterEach(() => vi.unstubAllGlobals());

describe("runtime OAuth configuration preserves Lifewoven return intent", () => {
  for (const [returnPath, intent] of [
    ["/state", "signIn"],
    ["/weave?module=story&prompt=identity", "signUp"],
    ["/ground/return?quick=fear", "signIn"],
    ["/pricing?tier=seeker", "signUp"],
    ["/pricing?tier=oracle", "signUp"],
  ] as const) {
    it(`preserves ${returnPath} and ${intent} using the actual URL generator`, () => {
      vi.stubGlobal("window", {
        location: { origin: "https://app.lifewoven.click" },
        __LIFEWOVEN_PUBLIC_CONFIG__: { appId: "public-existing-project", oauthPortalUrl: "https://login.example.test" },
      });
      const url = new URL(getLoginUrl(returnPath, intent));
      expect(url.origin).toBe("https://login.example.test");
      expect(url.searchParams.get("appId")).toBe("public-existing-project");
      expect(url.searchParams.get("type")).toBe(intent);
      expect(Buffer.from(url.searchParams.get("state")!, "base64").toString()).toBe(
        `https://lifeosplatform-krrwopfb.manus.space/api/oauth/callback||${returnPath}||https://app.lifewoven.click`
      );
    });
  }
});
