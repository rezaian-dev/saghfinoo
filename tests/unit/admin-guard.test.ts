// Admin role check and table paging bounds (needs .env.local and MongoDB for the paging test).
import { test, after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { isAdminRole } from "@/lib/admin/guard";
import { ADMIN_PAGE_SIZE, pageCatalog, ADMIN_MODELS } from "@/lib/db/admin-queries";

test("only the admin role passes the guard", () => {
  assert.equal(isAdminRole("admin"), true);
  assert.equal(isAdminRole("user"), false);
  assert.equal(isAdminRole(undefined), false);
  assert.equal(isAdminRole(null), false);
  assert.equal(isAdminRole("Admin"), false);
});

test("paging returns at most one page of rows and a page count of at least 1", async () => {
  const page = await pageCatalog(ADMIN_MODELS.listings, { page: 1 });
  assert.ok(page.items.length <= ADMIN_PAGE_SIZE);
  assert.ok(page.pages >= 1);
  const beyond = await pageCatalog(ADMIN_MODELS.listings, { page: 9999 });
  assert.equal(beyond.items.length, 0);
});

after(async () => {
  await mongoose.disconnect();
});
