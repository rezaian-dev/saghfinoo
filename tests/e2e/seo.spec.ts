// SEO contract: canonical URLs and redirects, one h1 per page, metadata, structured data, robots and sitemap.
import { test, expect } from "@playwright/test";

const PUBLIC_ROUTES = ["/", "/buy", "/buy/tehran", "/rent", "/rent/tehran", "/news", "/news/1-damavand-illegal-construction", "/realestates", "/realators", "/about", "/contact-us"];

test("old numeric and query URLs permanently redirect to canonical URLs", async ({ request, baseURL }) => {
  const news = await request.get(`${baseURL}/news/1`, { maxRedirects: 0 });
  expect(news.status()).toBe(308);
  expect(news.headers()["location"]).toMatch(/\/news\/1-damavand-illegal-construction$/);

  const city = await request.get(`${baseURL}/buy?city=tehran&page=2`, { maxRedirects: 0 });
  expect(city.status()).toBe(308);
  expect(city.headers()["location"]).toMatch(/\/buy\/tehran\?page=2$/);

  const rent = await request.get(`${baseURL}/rent?city=mashhad`, { maxRedirects: 0 });
  expect(rent.headers()["location"]).toMatch(/\/rent\/mashhad$/);
});

test("unknown content returns 404 instead of a soft page", async ({ request, baseURL }) => {
  expect((await request.get(`${baseURL}/news/999999`)).status()).toBe(404);
  expect((await request.get(`${baseURL}/buy/no-such-city`)).status()).toBe(404);
  expect((await request.get(`${baseURL}/realestate/999999-x`)).status()).toBe(404);
});

test("a listing detail URL redirects from its id and is canonical", async ({ page, request, baseURL }) => {
  const sitemap = await (await request.get(`${baseURL}/sitemap.xml`)).text();
  const url = sitemap.match(/<loc>([^<]*\/realestate\/[^<]+)<\/loc>/)?.[1];
  expect(url, "a listing URL in the sitemap").toBeTruthy();
  const path = new URL(url!).pathname;
  const id = path.match(/\/realestate\/(\d+)-/)?.[1];
  const numeric = await request.get(`${baseURL}/realestate/${id}`, { maxRedirects: 0 });
  expect(numeric.status()).toBe(308);
  await page.goto(path, { waitUntil: "load" });
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${path.replace(/[/.]/g, "\\$&")}$`));
});

test("public pages have a single h1, a title, a description and a canonical link", async ({ page, baseURL }) => {
  for (const route of PUBLIC_ROUTES) {
    await page.goto(route, { waitUntil: "load" });
    await expect(page.locator("h1"), `${route} h1`).toHaveCount(1);
    expect((await page.title()).length, `${route} title`).toBeGreaterThan(5);
    await expect(page.locator('meta[name="description"]'), `${route} description`).toHaveAttribute("content", /.{20,}/);
    await expect(page.locator('link[rel="canonical"]'), `${route} canonical`).toHaveAttribute("href", new RegExp(`^${baseURL!.replace(/[/.]/g, "\\$&")}`));
  }
});

test("pagination keeps its own canonical and filtered pages are noindex", async ({ page }) => {
  await page.goto("/buy/tehran?page=2", { waitUntil: "load" });
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/buy\/tehran\?page=2$/);
  await page.goto("/buy/tehran?propertyType=villa", { waitUntil: "load" });
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/buy\/tehran$/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("private account pages are noindex", async ({ page }) => {
  await page.goto("/profile", { waitUntil: "load" });
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("news article exposes NewsArticle and breadcrumb structured data", async ({ page }) => {
  await page.goto("/news/1-damavand-illegal-construction", { waitUntil: "load" });
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  const types = blocks.map((b) => JSON.parse(b)["@type"]);
  expect(types).toEqual(expect.arrayContaining(["NewsArticle", "BreadcrumbList"]));
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
});

test("robots.txt blocks private areas and points to the sitemap; sitemap lists canonical URLs", async ({ request, baseURL }) => {
  const robots = await (await request.get(`${baseURL}/robots.txt`)).text();
  expect(robots).toContain("Disallow: /admin");
  expect(robots).toContain("Disallow: /profile");
  expect(robots).toContain("Sitemap:");
  const sitemap = await request.get(`${baseURL}/sitemap.xml`);
  expect(sitemap.status()).toBe(200);
  const body = await sitemap.text();
  expect(body).toContain("/news/1-damavand-illegal-construction");
  expect(body).toContain("/buy/tehran");
  expect(body).not.toMatch(/\/news\/\d+<\/loc>/);
});
