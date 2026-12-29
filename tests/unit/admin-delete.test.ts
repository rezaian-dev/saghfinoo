// Input rules for admin deletes: only known tables and positive integer ids pass.
import { test } from "node:test";
import assert from "node:assert/strict";
import { deleteRowSchema } from "@/lib/admin/delete-row";

test("accepts a known table and a positive id", () => {
  assert.equal(deleteRowSchema.safeParse({ table: "listings", id: 12 }).success, true);
  assert.equal(deleteRowSchema.safeParse({ table: "news", id: "3" }).success, true);
});

test("rejects unknown tables", () => {
  assert.equal(deleteRowSchema.safeParse({ table: "users", id: 1 }).success, false);
  assert.equal(deleteRowSchema.safeParse({ table: "site_content", id: 1 }).success, false);
});

test("rejects ids that are not positive integers", () => {
  for (const id of [0, -1, 1.5, "abc", NaN]) {
    assert.equal(deleteRowSchema.safeParse({ table: "agents", id }).success, false, String(id));
  }
});
