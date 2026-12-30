// Real-time publishing: an admin edit shows on the public site right away, without a rebuild or a manual reload.
import { test, expect, type APIRequestContext } from "@playwright/test";
import mongoose from "mongoose";

const PASSWORD = "Admin12345";
const phones: string[] = [];
test.setTimeout(240_000);

async function withDb<T>(fn: (db: mongoose.mongo.Db) => Promise<T>): Promise<T> {
  await mongoose.connect(process.env.MONGODB_URI!);
  try {
    return await fn(mongoose.connection.db!);
  } finally {
    await mongoose.disconnect();
  }
}

// Auth endpoints are rate-limited per IP; retry a 429 after a short back-off.
async function postWithRetry(request: APIRequestContext, url: string, data: unknown, headers: Record<string, string>) {
  for (let attempt = 0; ; attempt++) {
    const res = await request.post(url, { headers, data });
    if (res.status() !== 429 || attempt >= 20) return res;
    await new Promise((r) => setTimeout(r, 4000));
  }
}

let adminPhone = "";
test.beforeAll(async ({ request, baseURL }) => {
  adminPhone = `0914${Math.floor(1000000 + Math.random() * 8999999)}`;
  phones.push(adminPhone);
  const signUp = await postWithRetry(request, `${baseURL}/api/auth/sign-up/email`, { email: `${adminPhone}@users.saghfinoo.invalid`, password: PASSWORD, name: "مدیر تست", username: adminPhone, securityQuestion: "q", securityAnswer: "a" }, { origin: baseURL!, "content-type": "application/json" });
  expect(signUp.status()).toBe(200);
  await withDb((db) => db.collection("users").updateOne({ username: adminPhone }, { $set: { role: "admin" } }));
});

test.afterAll(async () => {
  await withDb(async (db) => {
    for (const phone of phones) {
      const user = await db.collection("users").findOne({ username: phone });
      if (!user) continue;
      await db.collection("sessions").deleteMany({ userId: String(user._id) });
      await db.collection("accounts").deleteMany({ userId: String(user._id) });
      await db.collection("users").deleteOne({ _id: user._id });
    }
  });
});

test("an admin title edit appears on the public article page immediately", async ({ browser, baseURL }) => {
  const original = await withDb((db) => db.collection("news_articles").findOne({ id: 17 }, { projection: { title: 1 } }));
  expect(original).not.toBeNull();
  const marker = `تست بی‌درنگ ${Date.now()}`;

  // Admin edits through the real UI (server action + on-demand revalidation).
  const adminCtx = await browser.newContext({ baseURL, locale: "fa-IR" });
  const admin = await adminCtx.newPage();
  const signIn = await postWithRetry(adminCtx.request, `${baseURL}/api/auth/sign-in/username`, { username: adminPhone, password: PASSWORD }, { origin: baseURL!, "content-type": "application/json" });
  expect(signIn.status()).toBe(200);

  const saveTitle = async (title: string) => {
    await admin.goto("/admin/news/17", { waitUntil: "load" });
    // Wait for hydration so the submit handler is attached before clicking.
    await admin.waitForLoadState("networkidle");
    await admin.getByLabel(/عنوان خبر/).fill(title);
    await admin.getByRole("button", { name: "ذخیره تغییرات" }).click();
    // Saving redirects to the list, where the confirmation toast is shown.
    // The save action revalidates the cache, so allow more time than the default 5 s.
    await expect(admin).toHaveURL(/\/admin\/news$/, { timeout: 20_000 });
    await expect(admin.getByText("تغییرات ذخیره شد")).toBeVisible({ timeout: 20_000 });
  };

  // A visitor with no session. The first visit fills the static (ISR) cache with the old title.
  const guestCtx = await browser.newContext({ baseURL, locale: "fa-IR" });
  const guest = await guestCtx.newPage();
  try {
    await guest.goto("/news/17-waterproofing-roof-tips", { waitUntil: "load" });
    await expect(guest.getByText(original!.title).first()).toBeVisible();

    await saveTitle(marker);

    // After the edit, the cached page is invalidated: the next visit shows the new title.
    await guest.goto("/news/17-waterproofing-roof-tips", { waitUntil: "load" });
    await expect(guest.getByText(marker).first()).toBeVisible({ timeout: 15_000 });
  } finally {
    await guestCtx.close();
    // Restore through the same admin path, so the public page is refreshed too.
    await saveTitle(original!.title);
    await adminCtx.close();
  }
});
