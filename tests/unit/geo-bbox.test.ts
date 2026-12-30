// Map viewport parsing: only sane, bounded boxes reach the database.
import { test } from "node:test";
import assert from "node:assert/strict";
import { isIranCoordinate, parseBbox } from "@/lib/geo/bbox";

test("accepts a valid viewport and returns numbers", () => {
  assert.deepEqual(parseBbox({ south: "35.6", west: "51.2", north: "35.8", east: "51.5" }), { south: 35.6, west: 51.2, north: 35.8, east: 51.5 });
});

test("rejects missing, non-numeric, or inverted bounds", () => {
  assert.equal(parseBbox({ south: "35.6", west: "51.2", north: "35.8" }), null);
  assert.equal(parseBbox({ south: "x", west: "51.2", north: "35.8", east: "51.5" }), null);
  assert.equal(parseBbox({ south: "35.9", west: "51.2", north: "35.8", east: "51.5" }), null);
});

test("rejects viewports wider than the serving limit", () => {
  assert.equal(parseBbox({ south: "30", west: "40", north: "36", east: "51" }), null);
});

test("rejects out-of-range latitude and longitude", () => {
  assert.equal(parseBbox({ south: "35", west: "51", north: "91", east: "52" }), null);
  assert.equal(parseBbox({ south: "35", west: "-181", north: "36", east: "52" }), null);
});

test("Iran box check", () => {
  assert.equal(isIranCoordinate(35.7, 51.4), true);
  assert.equal(isIranCoordinate(48.85, 2.35), false);
});
