import type { Express } from "express";

export function getPublicConfig(env: NodeJS.ProcessEnv = process.env) {
  return {
    appId: env.VITE_APP_ID || env.MANUS_PROJECT_ID || "",
    oauthPortalUrl: env.VITE_OAUTH_PORTAL_URL || env.MANUS_OAUTH_PORTAL_URL || "",
    forgeApiUrl: env.VITE_FRONTEND_FORGE_API_URL || env.MANUS_API_URL || "",
    forgeBrowserKey: env.VITE_FRONTEND_FORGE_API_KEY || env.MANUS_API_BROWSER_KEY || "",
    analyticsEndpoint: env.VITE_ANALYTICS_ENDPOINT || env.MANUS_ANALYTICS_ENDPOINT || "",
    analyticsWebsiteId: env.VITE_ANALYTICS_WEBSITE_ID || env.MANUS_ANALYTICS_WEBSITE_ID || "",
  };
}

export function registerPublicConfig(app: Express) {
  // Container image builds do not need runtime credentials. Publish only this
  // fixed allowlist; never spread process.env or expose server/service secrets.
  app.get("/api/platform/config.js", (_req, res) => {
    const json = JSON.stringify(getPublicConfig()).replace(/</g, "\\u003c");
    res.type("application/javascript").set("Cache-Control", "no-store")
      .send(`window.__LIFEWOVEN_PUBLIC_CONFIG__=${json};`);
  });
}
