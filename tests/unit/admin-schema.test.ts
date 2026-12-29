// Editable-field rules for the admin forms: only declared fields, trimmed text, required and max length.
import { test } from "node:test";
import assert from "node:assert/strict";
import { RESOURCE_BY_TABLE } from "@/lib/admin/resources";
import { rowSchema } from "@/lib/admin/row-schema";

const listings = rowSchema(RESOURCE_BY_TABLE.listings);
const news = rowSchema(RESOURCE_BY_TABLE.news);

test("accepts declared fields and trims text", () => {
  const r = news.safeParse({ title: "  خبر تست  ", category: "بازار" });
  assert.equal(r.success, true);
  assert.equal(r.success && r.data.title, "خبر تست");
});

test("required text cannot be empty", () => {
  assert.equal(news.safeParse({ title: "   " }).success, false);
  assert.equal(listings.safeParse({ address: "" }).success, false);
});

test("rejects fields that are not editable (id, isSample, anything else)", () => {
  assert.equal(news.safeParse({ title: "x", isSample: false }).success, false);
  assert.equal(listings.safeParse({ address: "x", id: 99 }).success, false);
});

test("numbers are coerced; negative and non-numeric prices are rejected", () => {
  const ok = listings.safeParse({ address: "x", price: "1500" });
  assert.equal(ok.success && ok.data.price, 1500);
  assert.equal(listings.safeParse({ address: "x", price: -1 }).success, false);
  assert.equal(listings.safeParse({ address: "x", price: "abc" }).success, false);
});

test("enforces max length", () => {
  assert.equal(news.safeParse({ title: "ا".repeat(201) }).success, false);
});
