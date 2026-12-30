// Compact price labels and the listing quality score.
import { test } from "node:test";
import assert from "node:assert/strict";
import { shortPrice } from "@/lib/listing/price";
import { scoreListing } from "@/lib/listing/quality";

test("compact price labels", () => {
  assert.equal(shortPrice(4_200_000_000), "۴٫۲ میلیارد");
  assert.equal(shortPrice(500_000_000), "۵۰۰ میلیون");
  assert.equal(shortPrice(0), "");
});

test("a complete ad scores 100", () => {
  const q = scoreListing({
    address: "خیابان ولیعصر، پلاک ۱۲", size: 90, bedrooms: 2, amount: 5_000_000_000, lat: 35.7, lng: 51.4,
    description: "آپارتمان نوساز با نور کافی، پارکینگ و انباری، نزدیک مترو.",
  });
  assert.equal(q.score, 100);
  assert.equal(q.checks.every((c) => c.ok), true);
});

test("a bare ad scores low and names what is missing", () => {
  const q = scoreListing({ address: "کوتاه", size: 5, amount: 0 });
  assert.equal(q.score, 0);
  assert.equal(q.checks.find((c) => c.id === "pin")?.ok, false);
});

test("the pin alone is worth a quarter of the score", () => {
  assert.equal(scoreListing({ lat: 35.7, lng: 51.4 }).score, 25);
});

import { median, percentFrom } from "@/lib/listing/price";

test("median of odd and even lists", () => {
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 3, 2]), 2.5);
  assert.equal(median([]), 0);
});

test("percent difference from a reference", () => {
  assert.equal(percentFrom(80, 100), -20);
  assert.equal(percentFrom(125, 100), 25);
  assert.equal(percentFrom(10, 0), 0);
});
