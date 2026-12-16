type PublicConfig = {
  appId: string;
  oauthPortalUrl: string;
  forgeApiUrl: string;
  forgeBrowserKey: string;
  analyticsEndpoint: string;
  analyticsWebsiteId: string;
};

declare global {
  interface Window {
    __LIFEWOVEN_PUBLIC_CONFIG__?: Partial<PublicConfig>;
  }
}

export function getPlatformConfig(): PublicConfig {
  const runtime = typeof window === "undefined" ? undefined : window.__LIFEWOVEN_PUBLIC_CONFIG__;
  return {
    appId: runtime?.appId || import.meta.env.VITE_APP_ID || "",
    oauthPortalUrl: runtime?.oauthPortalUrl || import.meta.env.VITE_OAUTH_PORTAL_URL || "",
    forgeApiUrl: runtime?.forgeApiUrl || import.meta.env.VITE_FRONTEND_FORGE_API_URL || "",
    forgeBrowserKey: runtime?.forgeBrowserKey || import.meta.env.VITE_FRONTEND_FORGE_API_KEY || "",
    analyticsEndpoint: runtime?.analyticsEndpoint || import.meta.env.VITE_ANALYTICS_ENDPOINT || "",
    analyticsWebsiteId: runtime?.analyticsWebsiteId || import.meta.env.VITE_ANALYTICS_WEBSITE_ID || "",
  };
}
