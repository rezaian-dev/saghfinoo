// Saved-search matching, visit day window (Tehran calendar) and visit request validation.
import { test } from "node:test";
import assert from "node:assert/strict";
import { matchesSavedSearch } from "@/lib/user/saved-search-match";
import { isVisitDayAllowed, visitDayWindow } from "@/lib/user/visit-dates";
import { savedSearchSchema, visitRequestSchema } from "@/lib/user/alert-schemas";

const listing = { transactionType: "buy", city: "tehran", propertyType: "villa" };

test("a search matches on transaction and city", () => {
  assert.equal(matchesSavedSearch({ transactionType: "buy", city: "tehran" }, listing), true);
  assert.equal(matchesSavedSearch({ transactionType: "rent", city: "tehran" }, listing), false);
  assert.equal(matchesSavedSearch({ transactionType: "buy", city: "mashhad" }, listing), false);
});

test("property type narrows the search only when it is set", () => {
  assert.equal(matchesSavedSearch({ transactionType: "buy", city: "tehran", propertyType: "villa" }, listing), true);
  assert.equal(matchesSavedSearch({ transactionType: "buy", city: "tehran", propertyType: "store" }, listing), false);
  assert.equal(matchesSavedSearch({ transactionType: "buy", city: "tehran", propertyType: null }, listing), true);
});

test("the visit window is the next seven Tehran days, starting tomorrow", () => {
  // 2026-12-25 22:00 UTC is 2026-12-26 01:30 in Tehran, so "tomorrow" is 12-27.
  const now = new Date("2026-12-25T22:00:00Z");
  const days = visitDayWindow(now);
  assert.equal(days.length, 7);
  assert.equal(days[0], "2026-12-27");
  assert.equal(days[6], "2027-01-02");
});

test("today and days beyond the window are rejected", () => {
  // 2026-12-25 11:30 in Tehran: today is 12-25, the window runs 12-26 .. 2027-01-01.
  const now = new Date("2026-12-25T08:00:00Z");
  assert.equal(isVisitDayAllowed("2026-12-25", now), false);
  assert.equal(isVisitDayAllowed("2026-12-26", now), true);
  assert.equal(isVisitDayAllowed("2027-01-01", now), true);
  assert.equal(isVisitDayAllowed("2027-01-02", now), false);
});

test("saved search input is validated", () => {
  assert.equal(savedSearchSchema.safeParse({ transactionType: "buy", city: "tehran" }).success, true);
  assert.equal(savedSearchSchema.safeParse({ transactionType: "sell", city: "tehran" }).success, false);
  assert.equal(savedSearchSchema.safeParse({ transactionType: "buy", city: "tehran", propertyType: "castle" }).success, false);
});

test("visit request input is validated", () => {
  const ok = { listingId: 5, date: "2026-12-30", slot: "morning", note: "" };
  assert.equal(visitRequestSchema.safeParse(ok).success, true);
  assert.equal(visitRequestSchema.safeParse({ ...ok, date: "30/12/2026" }).success, false);
  assert.equal(visitRequestSchema.safeParse({ ...ok, slot: "midnight" }).success, false);
  assert.equal(visitRequestSchema.safeParse({ ...ok, listingId: 0 }).success, false);
  assert.equal(visitRequestSchema.safeParse({ ...ok, note: "x".repeat(301) }).success, false);
});
