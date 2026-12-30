// Map viewport API and chat stream access rules. Needs the app running at BASE_URL.
import { test } from "node:test";
import assert from "node:assert/strict";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";

test("map API rejects a missing or too-wide viewport", async () => {
  assert.equal((await fetch(`${BASE}/api/listings/map?south=35.6&west=51.2&north=35.8`)).status, 400);
  assert.equal((await fetch(`${BASE}/api/listings/map?south=30&west=40&north=36&east=51`)).status, 400);
});

test("map API returns only listings inside the viewport", async () => {
  const res = await fetch(`${BASE}/api/listings/map?south=35.6&west=51.2&north=35.8&east=51.5`);
  assert.equal(res.status, 200);
  const body = (await res.json()) as { items: { lat: number; lng: number }[] };
  assert.ok(Array.isArray(body.items));
  for (const item of body.items) {
    assert.ok(item.lat >= 35.6 && item.lat <= 35.8, `lat ${item.lat} outside`);
    assert.ok(item.lng >= 51.2 && item.lng <= 51.5, `lng ${item.lng} outside`);
  }
});

test("map API accepts a transaction filter and ignores unknown values", async () => {
  const res = await fetch(`${BASE}/api/listings/map?south=35.6&west=51.2&north=35.8&east=51.5&transactionType=bogus`);
  assert.equal(res.status, 200);
});

test("chat stream refuses guests", async () => {
  const res = await fetch(`${BASE}/api/chat/0123456789abcdef01234567/stream`, { redirect: "manual" });
  assert.equal(res.status, 401);
});
