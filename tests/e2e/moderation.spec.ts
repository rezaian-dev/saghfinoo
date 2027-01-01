// Listing moderation through the admin UI: a hidden listing leaves the public API and returns 404 on its page; showing it again restores it.
// The temporary admin account is removed in `afterAll`; the listing is restored in `finally`.
import { test, expect, type APIRequestContext } from "@playwright/test";
import mongoose from "mongoose";

const PASSWORD = "Admin12345";
const phone = `0915${Math.floor(1000000 + Math.random() * 8999999)}`;
test.setTimeout(240_000);

async function withDb<T>(fn: (db: mongoose.mongo.Db) => Promise<T>): Promise<T> {
  await mongoose.connect(process.env.MONGODB_URI!);
  try {
    return await fn(mongoose.connection.db!);
  } finally {
    await mongoose.disconnect();
  }
}

async function postWithRetry(request: APIRequestContext, url: string, data: unknown, headers: Record<string, string>) {
  for (let attempt = 0; ; attempt++) {
    const res = await request.post(url, { headers, data });
    if (res.status() !== 429 || attempt >= 20) return res;
    await new Promise((r) => setTimeout(r, 4000));
  }
}

test.beforeAll(async ({ request, baseURL }) => {
  const signUp = await postWithRetry(request, `${baseURL}/api/auth/sign-up/email`, { email: `${phone}@users.saghfinoo.invalid`, password: PASSWORD, name: "مدیر تست بازبینی", username: phone, securityQuestion: "q", securityAnswer: "a" }, { origin: baseURL!, "content-type": "application/json" });
  expect(signUp.status()).toBe(200);
  await withDb((db) => db.collection("users").updateOne({ username: phone }, { $set: { role: "admin" } }));
});

test.afterAll(async () => {
  await withDb(async (db) => {
    const user = await db.collection("users").findOne({ username: phone });
    if (!user) return;
    await db.collection("sessions").deleteMany({ userId: String(user._id) });
    await db.collection("accounts").deleteMany({ userId: String(user._id) });
    await db.collection("users").deleteOne({ _id: user._id });
  });
});

test("admin hides a listing from the public site and shows it again", async ({ page, context, baseURL }) => {
  const request = context.request; // same cookie jar as the page, so the admin session applies to both
  // The lowest id is always on the first admin page (sorted by id), and its original state is restored in `finally`.
  const { listingId, original } = await withDb(async (db) => {
    const doc = await db.collection("listings").findOne({}, { projection: { id: 1, moderation: 1 }, sort: { id: 1 } });
    return { listingId: doc!.id as number, original: (doc!.moderation as string | undefined) ?? null };
  });
  try {
    const signIn = await postWithRetry(request, `${baseURL}/api/auth/sign-in/username`, { username: phone, password: PASSWORD }, { origin: baseURL!, "content-type": "application/json" });
    expect(signIn.status()).toBe(200);
    expect((await request.get(`${baseURL}/api/listings/${listingId}`)).status()).toBe(200);

    const fa = String(listingId).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
    const row = page.locator("li").filter({ has: page.locator("p", { hasText: new RegExp(`^${fa} · `) }) });
    await page.goto(`${baseURL}/admin/moderation`, { waitUntil: "domcontentloaded" });
    await expect(row).toBeVisible({ timeout: 20_000 });
    await row.getByRole("button", { name: "پنهان کردن از سایت" }).click();
    await expect(row.getByRole("button", { name: "نمایش در سایت" })).toBeVisible();
    expect((await request.get(`${baseURL}/api/listings/${listingId}`)).status()).toBe(404);

    await row.getByRole("button", { name: "نمایش در سایت" }).click();
    await expect(row.getByRole("button", { name: "پنهان کردن از سایت" })).toBeVisible();
    expect((await request.get(`${baseURL}/api/listings/${listingId}`)).status()).toBe(200);
  } finally {
    await withDb((db) =>
      db.collection("listings").updateOne({ id: listingId }, original === null ? { $unset: { moderation: "" } } : { $set: { moderation: original } }),
    );
  }
});
