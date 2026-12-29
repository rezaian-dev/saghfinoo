// SEO routes over HTTP: rent and buy city paths, legacy redirects, listing detail and robots/sitemap.
// Needs the app running (BASE_URL, default http://localhost:3000). Run: npm run test:api
import { test } from "node:test";
import assert from "node:assert/strict";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";

// Fetch without following redirects so 308 targets can be asserted.
async function raw(path: string) {
  const res = await fetch(`${BASE}${path}`, { redirect: "manual" });
  return { status: res.status, location: res.headers.get("location") ?? "", text: await res.text() };
}

test("rent and buy city paths render with a canonical link", async () => {
  for (const path of ["/buy", "/rent", "/buy/tehran", "/rent/tehran"]) {
    const { status, text } = await raw(path);
    assert.equal(status, 200, path);
    assert.match(text, /rel="canonical"/, path);
  }
});

test("old ?city= query redirects to the city path with 308", async () => {
  const { status, location } = await raw("/buy?city=tehran");
  assert.equal(status, 308);
  assert.match(location, /\/buy\/tehran$/);
});

test("numeric news and listing URLs redirect to the slug URL", async () => {
  const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
  const news = sitemap.match(/<loc>[^<]*\/news\/(\d+)-([^<]+)<\/loc>/);
  assert.ok(news, "a news URL in the sitemap");
  const newsRes = await raw(`/news/${news[1]}`);
  assert.equal(newsRes.status, 308);
  assert.match(newsRes.location, new RegExp(`/news/${news[1]}-${news[2]}$`));

  const listing = sitemap.match(/<loc>[^<]*\/realestate\/(\d+)-([^<]+)<\/loc>/);
  assert.ok(listing, "a listing URL in the sitemap");
  const listingRes = await raw(`/realestate/${listing[1]}`);
  assert.equal(listingRes.status, 308);
  assert.match(listingRes.location, new RegExp(`/realestate/${listing[1]}-${listing[2]}$`));
});

test("unknown ids and cities return 404", async () => {
  assert.equal((await raw("/news/999999")).status, 404);
  assert.equal((await raw("/realestate/999999-x")).status, 404);
  assert.equal((await raw("/buy/no-such-city")).status, 404);
  assert.equal((await raw("/rent/no-such-city")).status, 404);
});

test("robots.txt points to the sitemap and sitemap lists rent pages", async () => {
  const robots = await raw("/robots.txt");
  assert.equal(robots.status, 200);
  assert.match(robots.text, /Sitemap:/);
  const sitemap = await raw("/sitemap.xml");
  assert.equal(sitemap.status, 200);
  assert.match(sitemap.text, /\/rent\/tehran/);
});
