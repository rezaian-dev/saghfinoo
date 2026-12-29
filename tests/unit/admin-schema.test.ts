// Editable-field rules for the admin forms: only declared fields, trimmed text, required and max length.
import { test } from "node:test";
import assert from "node:assert/strict";
import { RESOURCE_BY_TABLE, type Table } from "@/lib/admin/resources";
import { rowSchema } from "@/lib/admin/row-schema";

const listings = rowSchema(RESOURCE_BY_TABLE.listings);
const news = rowSchema(RESOURCE_BY_TABLE.news);

// A payload that satisfies every required field, so each test changes only what it checks.
function valid(table: Table, extra: Record<string, unknown> = {}) {
  const fields = RESOURCE_BY_TABLE[table].fields.filter((f) => f.required);
  const base = Object.fromEntries(
    fields.map((f) => [f.key, f.type === "number" ? "1" : f.type === "select" ? f.options?.[0].value : "x"]),
  );
  return { ...base, ...extra };
}

test("accepts declared fields and trims text", () => {
  const r = news.safeParse(valid("news", { title: "  خبر تست  " }));
  assert.equal(r.success, true);
  assert.equal(r.success && r.data.title, "خبر تست");
});

test("required text cannot be empty", () => {
  assert.equal(news.safeParse(valid("news", { title: "   " })).success, false);
  assert.equal(listings.safeParse(valid("listings", { address: "" })).success, false);
});

test("rejects fields that are not editable (id, isSample, anything else)", () => {
  assert.equal(news.safeParse(valid("news", { isSample: false })).success, false);
  assert.equal(listings.safeParse(valid("listings", { id: 99 })).success, false);
});

test("numbers are coerced; negative and non-numeric sizes are rejected", () => {
  const ok = listings.safeParse(valid("listings", { size: "1500" }));
  assert.equal(ok.success && ok.data.size, 1500);
  assert.equal(listings.safeParse(valid("listings", { size: -1 })).success, false);
  assert.equal(listings.safeParse(valid("listings", { size: "abc" })).success, false);
});

test("enforces max length", () => {
  assert.equal(news.safeParse(valid("news", { title: "ا".repeat(201) })).success, false);
});
