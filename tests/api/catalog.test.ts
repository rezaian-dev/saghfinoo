// Public catalog API over HTTP: list, filters, pagination limits, detail and error codes.
// Needs the app running (BASE_URL, default http://localhost:3000). Run: npm run test:api
import { test } from "node:test";
import assert from "node:assert/strict";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";

async function getJson(path: string) {
  const res = await fetch(`${BASE}${path}`);
  const body = await res.json().catch(() => null);
  return { status: res.status, body, type: res.headers.get("content-type") ?? "" };
}

type ListBody = { items: Record<string, unknown>[]; total: number; page: number; limit: number };

test("health reports ok and the database name", async () => {
  const { status, body } = await getJson("/api/health");
  assert.equal(status, 200);
  assert.equal(body.ok, true);
  assert.equal(typeof body.db, "string");
});

for (const [path, key] of [
  ["/api/listings", "listings"],
  ["/api/agents", "agents"],
  ["/api/realestate-cards", "cards"],
  ["/api/news", "news"],
] as const) {
  test(`${path} lists items with paging metadata and JSON content type`, async () => {
    const { status, body, type } = await getJson(`${path}?limit=2`);
    assert.equal(status, 200, key);
    assert.match(type, /application\/json/);
    const list = body as ListBody;
    assert.ok(Array.isArray(list.items));
    assert.ok(list.items.length <= 2);
    assert.equal(list.page, 1);
    assert.equal(list.limit, 2);
    assert.ok(list.total >= list.items.length);
    for (const item of list.items) assert.equal(typeof item.id, "number");
  });

  test(`${path} clamps bad paging values instead of failing`, async () => {
    const { status, body } = await getJson(`${path}?page=0&limit=abc`);
    assert.equal(status, 200);
    assert.equal((body as ListBody).page, 1);
    assert.equal((body as ListBody).limit, 20);
    const capped = await getJson(`${path}?limit=100000`);
    assert.equal((capped.body as ListBody).limit, 100);
  });
}

test("listings filter by city and return only that city", async () => {
  const { body } = await getJson("/api/listings?city=tehran&limit=100");
  const list = body as ListBody;
  assert.ok(list.total > 0, "seeded Tehran listings exist");
  assert.ok(list.items.every((i) => i.city === "tehran"));
});

test("a city with no listings returns an empty list, not an error", async () => {
  const { status, body } = await getJson(`/api/listings?city=${encodeURIComponent("ardabil")}`);
  assert.equal(status, 200);
  assert.deepEqual(body, { items: [], total: 0, page: 1, limit: 20 });
});

test("listings accept a Persian city slug from the full city list", async () => {
  const { status, body } = await getJson(`/api/listings?city=${encodeURIComponent("گلسار")}`);
  assert.equal(status, 200);
  assert.ok((body as ListBody).total > 0, "every city in the list has sample listings");
});

test("news filters by category", async () => {
  const { body } = await getJson("/api/news?category=construction&limit=100");
  const list = body as ListBody;
  assert.ok(list.items.every((i) => i.category === "construction"));
  const none = await getJson("/api/news?category=does-not-exist");
  assert.equal((none.body as ListBody).total, 0);
});

test("pages past the end return no items", async () => {
  const { status, body } = await getJson("/api/news?page=500&limit=20");
  assert.equal(status, 200);
  assert.equal((body as ListBody).items.length, 0);
});

for (const [path, sample] of [
  ["/api/listings/1", "listing"],
  ["/api/agents/1", "agent"],
  ["/api/news/8", "news"],
  ["/api/realestate-cards/1", "card"],
] as const) {
  const id = Number(path.split("/").pop());
  test(`${path} returns one item with its numeric id`, async () => {
    const { status, body } = await getJson(path);
    assert.equal(status, 200, sample);
    assert.equal((body as { item: { id: number } }).item.id, id);
  });

  test(`${path} returns 400 for a non-integer id and 404 for a missing one`, async () => {
    assert.equal((await getJson(path.replace(/\/\d+$/, "/1.5"))).status, 400);
    assert.equal((await getJson(path.replace(/\/\d+$/, "/abc"))).status, 400);
    assert.equal((await getJson(path.replace(/\/\d+$/, "/999999"))).status, 404);
    assert.equal((await getJson(path.replace(/\/\d+$/, "/0"))).status, 404);
  });
}

test("responses hide internal Mongo fields _id and __v", async () => {
  const list = (await getJson("/api/news?limit=1")).body as ListBody;
  assert.equal("_id" in list.items[0], false);
  assert.equal("__v" in list.items[0], false);
  const item = (await getJson("/api/listings/1")).body as { item: object };
  assert.equal("_id" in item.item, false);
  assert.equal("__v" in item.item, false);
});

test("unknown API paths return 404", async () => {
  const res = await fetch(`${BASE}/api/does-not-exist`);
  assert.equal(res.status, 404);
});
