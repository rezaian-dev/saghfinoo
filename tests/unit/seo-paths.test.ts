// Unit tests for canonical URL helpers: slug shape, id parsing and city path encoding.
import { test } from "node:test";
import assert from "node:assert/strict";
import { listingPath, listingSlug, newsPath, newsSlug, parseIdParam, cityPath } from "../../src/lib/seo/paths.ts";

test("listing slugs are descriptive and include the id", () => {
  assert.equal(listingSlug({ id: 3, propertyType: "farm", transactionType: "buy" }), "3-apartment-for-sale");
  assert.equal(listingPath({ id: 7, propertyType: "villa", transactionType: "rent" }), "/realestate/7-villa-for-rent");
  assert.equal(listingSlug({ id: 9 }), "9-property-for-sale");
});

test("news slugs fall back to the id when no slug is set", () => {
  assert.equal(newsSlug({ id: 1, slug: "damavand" }), "1-damavand");
  assert.equal(newsPath({ id: 4 }), "/news/4");
});

test("parseIdParam reads the id and rejects non-numeric params", () => {
  assert.deepEqual(parseIdParam("12-some-slug"), { id: 12, rest: "some-slug" });
  assert.deepEqual(parseIdParam("5"), { id: 5, rest: "" });
  assert.equal(parseIdParam("abc"), null);
  assert.equal(parseIdParam("0-x"), null);
  assert.equal(parseIdParam("-3"), null);
});

test("city paths percent-encode Persian slugs", () => {
  assert.equal(cityPath("/buy", "tehran"), "/buy/tehran");
  assert.equal(cityPath("/rent", "اراک"), "/rent/%D8%A7%D8%B1%D8%A7%DA%A9");
});
