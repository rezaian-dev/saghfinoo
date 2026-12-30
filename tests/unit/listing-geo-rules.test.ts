// Ad form rules for location and description, plus chat message limits.
import { test } from "node:test";
import assert from "node:assert/strict";
import { listingSchema } from "@/lib/user/listing-schema";
import { messageSchema } from "@/lib/chat/schema";

const base = { transactionType: "buy", propertyType: "farm", city: "tehran", address: "خیابان ولیعصر ۱۲", size: "80", bedrooms: "2", amount: "5000000000" };

test("an ad without a pin is valid", () => {
  assert.equal(listingSchema.safeParse({ ...base, lat: "", lng: "" }).success, true);
});

test("a pin needs both coordinates", () => {
  const r = listingSchema.safeParse({ ...base, lat: "35.7", lng: "" });
  assert.equal(r.success, false);
});

test("a pin outside Iran is rejected", () => {
  assert.equal(listingSchema.safeParse({ ...base, lat: "48.85", lng: "2.35" }).success, false);
});

test("a pin inside Iran is accepted and converted to numbers", () => {
  const r = listingSchema.safeParse({ ...base, lat: "35.7", lng: "51.4" });
  assert.equal(r.success, true);
  if (r.success) assert.deepEqual([r.data.lat, r.data.lng], [35.7, 51.4]);
});

test("description is optional and capped", () => {
  assert.equal(listingSchema.safeParse({ ...base, description: "a".repeat(2001) }).success, false);
  assert.equal(listingSchema.safeParse({ ...base, description: "" }).success, true);
});

test("chat messages: trimmed, non-empty, at most 1000 characters", () => {
  assert.equal(messageSchema.safeParse({ text: "   " }).success, false);
  assert.equal(messageSchema.safeParse({ text: "  سلام  " }).data?.text, "سلام");
  assert.equal(messageSchema.safeParse({ text: "x".repeat(1001) }).success, false);
});
