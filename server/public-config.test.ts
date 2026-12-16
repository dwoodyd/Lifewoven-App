import { describe, it, expect } from "vitest";
import express from "express";
import { readFileSync } from "node:fs";
import { getPublicConfig, registerPublicConfig } from "./_core/publicConfig";

const source = (file: string) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");

describe("public deployment configuration", () => {
  it("provides runtime auth values without requiring them in the image build", () => {
    expect(getPublicConfig({ MANUS_PROJECT_ID: "public-project", MANUS_OAUTH_PORTAL_URL: "https://example.test" })).toMatchObject({
      appId: "public-project", oauthPortalUrl: "https://example.test",
    });
    expect(getPublicConfig({ VITE_APP_ID: "legacy-project", MANUS_PROJECT_ID: "new-project" }).appId).toBe("legacy-project");
  });

  it("exposes only the explicit public allowlist, never runtime credentials", () => {
    const config = getPublicConfig({ JWT_SECRET: "secret-jwt", MANUS_JWT_SECRET: "secret-session", MANUS_API_KEY: "secret-server", BUILT_IN_FORGE_API_KEY: "secret-forge", DATABASE_URL: "secret-db", PAYPAL_CLIENT_SECRET: "secret-paypal", MANUS_API_BROWSER_KEY: "public-browser" });
    expect(config.forgeBrowserKey).toBe("public-browser");
    expect(JSON.stringify(config)).not.toContain("secret-");
    expect(Object.keys(config)).toEqual(["appId", "oauthPortalUrl", "forgeApiUrl", "forgeBrowserKey", "analyticsEndpoint", "analyticsWebsiteId"]);
  });

  it("serves executable config with no cache and no HTML content type", async () => {
    const app = express();
    registerPublicConfig(app);
    const server = app.listen(0, "127.0.0.1");
    try {
      await new Promise<void>((resolve) => server.on("listening", resolve));
      const address = server.address();
      if (!address || typeof address === "string") throw new Error("No test listener");
      const response = await fetch(`http://127.0.0.1:${address.port}/api/platform/config.js`);
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toContain("application/javascript");
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(await response.text()).toMatch(/^window\.__LIFEWOVEN_PUBLIC_CONFIG__=\{/);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });
});

describe("actual Lifewoven icon", () => {
  it("uses committed versioned browser/touch icons and the same mark in PWA metadata", () => {
    const html = source("client/index.html");
    expect(html).toContain('/brand/lifewoven-32.png?v=20261216');
    expect(html).toContain('/favicon.ico?v=20261216');
    expect(html).toContain('/brand/lifewoven-180.png?v=20261216');
    const icon = readFileSync(new URL("../client/public/brand/lifewoven-32.png", import.meta.url));
    expect(icon.subarray(1, 4).toString()).toBe("PNG");
    expect(icon.readUInt32BE(16)).toBe(32);
    expect(source("vite.config.ts")).toContain('/brand/lifewoven-192.png');
    expect(source("Dockerfile")).not.toMatch(/RUN .*db:push|RUN .*drizzle.*migrat/);
  });
});
