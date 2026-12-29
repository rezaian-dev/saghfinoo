// Site-wide SEO settings. Set SITE_URL to the public origin (no trailing slash) in production.
export const SITE_NAME = "سقفینو";
export const SITE_URL = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const absoluteUrl = (path: string) => `${SITE_URL}${path}`;
export const DEFAULT_CITY = "tehran";
