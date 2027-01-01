// Admin area over HTTP. Needs the app running (BASE_URL, default http://localhost:3000) and .env.local.
// Run: npm run test:api
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongo";
import { auth } from "@/lib/auth/auth";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const USER_PHONE = "09129990002";
const ADMIN_PHONE = "09129990003";
const PASSWORD = "Admin12345";

async function removeUsers() {
  await connectDB();
  const db = mongoose.connection.db!;
  for (const phone of [USER_PHONE, ADMIN_PHONE]) {
    const user = await db.collection("users").findOne({ username: phone });
    if (!user) continue;
    await db.collection("sessions").deleteMany({ userId: String(user._id) });
    await db.collection("accounts").deleteMany({ userId: String(user._id) });
    await db.collection("users").deleteOne({ _id: user._id });
  }
}

// Signs in over HTTP and returns the session cookie header.
async function cookieFor(phone: string) {
  const res = await fetch(`${BASE}/api/auth/sign-in/username`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: BASE },
    body: JSON.stringify({ username: phone, password: PASSWORD }),
  });
  assert.equal(res.status, 200, `sign-in for ${phone}`);
  return (res.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
}

before(async () => {
  await removeUsers();
  for (const [phone, name] of [[USER_PHONE, "کاربر"], [ADMIN_PHONE, "مدیر"]] as const) {
    await auth.api.signUpEmail({
      body: { email: `${phone}@users.saghfinoo.invalid`, password: PASSWORD, name, username: phone, securityQuestion: "q", securityAnswer: "a" } as never,
    });
  }
  await connectDB();
  await mongoose.connection.db!.collection("users").updateOne({ username: ADMIN_PHONE }, { $set: { role: "admin" } });
});

after(async () => {
  await removeUsers();
  await mongoose.disconnect();
});

test("anonymous visitors are redirected away from /admin", async () => {
  const res = await fetch(`${BASE}/admin`, { redirect: "manual" });
  assert.ok([307, 302, 308].includes(res.status), `status ${res.status}`);
  assert.equal(new URL(res.headers.get("location")!, BASE).pathname, "/");
});

test("signed-in non-admin users are redirected away from /admin", async () => {
  const cookie = await cookieFor(USER_PHONE);
  const res = await fetch(`${BASE}/admin/listings`, { headers: { cookie }, redirect: "manual" });
  assert.ok([307, 302, 308].includes(res.status), `status ${res.status}`);
  assert.equal(new URL(res.headers.get("location")!, BASE).pathname, "/");
});

test("admins see the dashboard and a table; unknown tables return 404", async () => {
  const cookie = await cookieFor(ADMIN_PHONE);
  const dash = await fetch(`${BASE}/admin`, { headers: { cookie } });
  assert.equal(dash.status, 200);
  assert.ok((await dash.text()).includes("داشبورد"));

  const table = await fetch(`${BASE}/admin/agents?page=1`, { headers: { cookie } });
  assert.equal(table.status, 200);

  const unknown = await fetch(`${BASE}/admin/no-such-table`, { headers: { cookie } });
  assert.equal(unknown.status, 404);
});
