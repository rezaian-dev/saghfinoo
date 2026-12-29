// Account flows: register an ad, see it in my ads, save it, see it in saved ads; and the contact form.
// Creates its own user, listing and messages, and removes them in afterAll.
import { test, expect, type APIRequestContext } from "@playwright/test";
import mongoose from "mongoose";

const PASSWORD = "Admin12345";

// Sign-up and sign-in are rate-limited per IP; allow time for back-off retries.
test.setTimeout(240_000);
const phone = `0915${Math.floor(1000000 + Math.random() * 8999999)}`;
const address = `خیابان تست ${Date.now()}`;
const contactName = `تست تماس ${Date.now()}`;

// Auth endpoints are rate-limited per IP; retry a 429 after a short back-off.
async function postWithRetry(request: APIRequestContext, url: string, data: unknown, headers: Record<string, string>) {
  for (let attempt = 0; ; attempt++) {
    const res = await request.post(url, { headers, data });
    if (res.status() !== 429 || attempt >= 20) return res;
    await new Promise((r) => setTimeout(r, 4000)); // auth limiter window is about 10 seconds
  }
}

async function withDb<T>(fn: (db: mongoose.mongo.Db) => Promise<T>): Promise<T> {
  await mongoose.connect(process.env.MONGODB_URI!);
  try {
    return await fn(mongoose.connection.db!);
  } finally {
    await mongoose.disconnect();
  }
}

test.afterAll(async () => {
  await withDb(async (db) => {
    const user = await db.collection("users").findOne({ username: phone });
    await db.collection("listings").deleteMany({ address });
    await db.collection("contact_messages").deleteMany({ name: contactName });
    if (!user) return;
    await db.collection("saved_listings").deleteMany({ userId: String(user._id) });
    await db.collection("sessions").deleteMany({ userId: String(user._id) });
    await db.collection("accounts").deleteMany({ userId: String(user._id) });
    await db.collection("users").deleteOne({ _id: user._id });
  });
});

test("guests are asked to sign in on the register and profile pages", async ({ page }) => {
  await page.goto("/register", { waitUntil: "load" });
  await expect(page.getByText("برای ثبت آگهی ابتدا وارد سقفینو شوید")).toBeVisible();
  await page.goto("/profile/saved-ads", { waitUntil: "load" });
  await expect(page.getByText("برای دیدن آگهی‌های ذخیره‌شده ابتدا وارد شوید")).toBeVisible();
});

test("a signed-in user registers an ad, finds it in my ads, saves it and sees it in saved ads", async ({ page, context, baseURL }) => {
  const signUp = await postWithRetry(context.request, `${baseURL}/api/auth/sign-up/email`, { email: `${phone}@users.saghfinoo.invalid`, password: PASSWORD, name: "کاربر تست", username: phone, securityQuestion: "q", securityAnswer: "a" }, { origin: baseURL!, "content-type": "application/json" });
  expect(signUp.status()).toBe(200);
  const signIn = await postWithRetry(context.request, `${baseURL}/api/auth/sign-in/username`, { username: phone, password: PASSWORD }, { origin: baseURL!, "content-type": "application/json" });
  expect(signIn.status()).toBe(200);

  await page.goto("/register", { waitUntil: "load" });
  await page.getByLabel("نشانی").fill(address);
  await page.getByLabel("متراژ (متر)").fill("85");
  await page.getByLabel("تعداد اتاق").fill("2");
  await page.getByLabel("قیمت کل (تومان)").fill("3500000000");
  await page.locator("form").getByRole("button", { name: "ثبت آگهی" }).click();
  await expect(page).toHaveURL(/\/profile\/my-ads$/);
  await expect(page.getByText(address).first()).toBeVisible();

  const created = await withDb((db) => db.collection("listings").findOne({ address }, { projection: { id: 1, ownerId: 1 } }));
  expect(created).not.toBeNull();

  // Public API never exposes the owner id.
  const api = await context.request.get(`${baseURL}/api/listings/${created!.id}`);
  expect(api.status()).toBe(200);
  expect(JSON.stringify(await api.json())).not.toContain("ownerId");

  await page.goto(`/realestate/${created!.id}`, { waitUntil: "load" });
  await expect(page.getByRole("heading", { level: 1 })).toContainText("فروش");
  await page.getByRole("button", { name: "ذخیره آگهی" }).click();
  await expect(page.getByRole("button", { name: "ذخیره شده" })).toBeVisible();

  await page.goto("/profile/saved-ads", { waitUntil: "load" });
  await expect(page.getByText(address).first()).toBeVisible();
});

test("contact form shows field errors, then stores a valid message", async ({ page }) => {
  await page.goto("/contact-us", { waitUntil: "load" });
  await page.getByLabel("نام و نام خانوادگی").fill("ا");
  await page.getByLabel("شماره موبایل").fill("123");
  await page.getByLabel("پیام").fill("کوتاه");
  await page.getByRole("button", { name: "ارسال پیام" }).click();
  await expect(page.getByText("نام را وارد کنید")).toBeVisible();
  await expect(page.getByText("شماره موبایل معتبر نیست")).toBeVisible();

  await page.getByLabel("نام و نام خانوادگی").fill(contactName);
  await page.getByLabel("شماره موبایل").fill("09121234567");
  await page.getByLabel("پیام").fill("این یک پیام آزمایشی برای فرم تماس است.");
  await page.getByRole("button", { name: "ارسال پیام" }).click();
  await expect(page.getByRole("status")).toContainText("پیام شما ثبت شد");

  const stored = await withDb((db) => db.collection("contact_messages").findOne({ name: contactName }));
  expect(stored?.read).toBe(false);
});
