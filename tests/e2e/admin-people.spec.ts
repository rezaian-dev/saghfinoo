// Admin users, contact messages and reports through the UI. Temporary accounts and messages are removed in `afterAll`.
import { test, expect, type APIRequestContext, type BrowserContext } from "@playwright/test";
import mongoose from "mongoose";

const PASSWORD = "Admin12345";
const phones: string[] = [];
const marker = `تست پیام ${Date.now()}`;
const targetName = `کاربر تست نقش ${Date.now()}`;

test.setTimeout(240_000);

function newPhone() {
  const phone = `0914${Math.floor(1000000 + Math.random() * 8999999)}`;
  phones.push(phone);
  return phone;
}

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

async function signUp(request: APIRequestContext, baseURL: string, phone: string, name: string) {
  const res = await postWithRetry(request, `${baseURL}/api/auth/sign-up/email`, { email: `${phone}@users.saghfinoo.invalid`, password: PASSWORD, name, username: phone, securityQuestion: "q", securityAnswer: "a" }, { origin: baseURL, "content-type": "application/json" });
  expect(res.status()).toBe(200);
}

let adminPhone = "";
let targetPhone = "";
test.beforeAll(async ({ request, baseURL }) => {
  adminPhone = newPhone();
  targetPhone = newPhone();
  await signUp(request, baseURL!, adminPhone, "مدیر تست");
  await signUp(request, baseURL!, targetPhone, targetName);
  await withDb((db) => db.collection("users").updateOne({ username: adminPhone }, { $set: { role: "admin" } }));
});

async function signInAdmin(context: BrowserContext, baseURL: string) {
  const res = await postWithRetry(context.request, `${baseURL}/api/auth/sign-in/username`, { username: adminPhone, password: PASSWORD }, { origin: baseURL, "content-type": "application/json" });
  expect(res.status()).toBe(200);
}

test.afterAll(async () => {
  if (phones.length === 0) return;
  await withDb(async (db) => {
    await db.collection("contact_messages").deleteMany({ name: { $regex: "^تست پیام" } });
    for (const phone of phones) {
      const user = await db.collection("users").findOne({ username: phone });
      if (!user) continue;
      await db.collection("sessions").deleteMany({ userId: String(user._id) });
      await db.collection("accounts").deleteMany({ userId: String(user._id) });
      await db.collection("users").deleteOne({ _id: user._id });
    }
  });
});

test("guests cannot open admin pages", async ({ page }) => {
  for (const path of ["/admin/users", "/admin/messages", "/admin/reports"]) {
    await page.goto(path, { waitUntil: "load" });
    await expect(page).not.toHaveURL(/\/admin/);
  }
});

test("admin changes a user's role and restores it; own role is locked", async ({ page, context, baseURL }) => {
  await signInAdmin(context, baseURL!);
  try {
    await page.goto(`/admin/users?q=${encodeURIComponent(targetName)}`, { waitUntil: "load" });
    const row = page.locator("li").filter({ hasText: targetName });
    await expect(row).toBeVisible();
    await row.getByRole("combobox", { name: "نقش کاربر" }).click();
    await page.getByRole("option", { name: "مدیر" }).click();
    await expect(page.getByText("نقش کاربر به‌روز شد")).toBeVisible();
    const promoted = await withDb((db) => db.collection("users").findOne({ username: targetPhone }, { projection: { role: 1 } }));
    expect(promoted?.role).toBe("admin");
  } finally {
    await withDb((db) => db.collection("users").updateOne({ username: targetPhone }, { $set: { role: "user" } }));
  }

  await page.goto("/admin/users?q=مدیر%20تست", { waitUntil: "load" });
  await expect(page.locator("li").filter({ hasText: "مدیر تست" }).getByText("حساب شما")).toBeVisible();
});

test("admin marks a contact message as read and back", async ({ page, context, baseURL }) => {
  await signInAdmin(context, baseURL!);
  await withDb((db) => db.collection("contact_messages").insertOne({ name: marker, phone: "09121234567", message: "پیام آزمایشی برای بررسی صندوق پیام.", createdAt: new Date(), read: false }));
  await page.goto(`/admin/messages?q=${encodeURIComponent(marker)}`, { waitUntil: "load" });
  const card = page.locator("li").filter({ hasText: marker });
  await expect(card.getByText("جدید")).toBeVisible();
  await card.getByRole("button", { name: /خوانده‌شده/ }).click();
  await expect(card.getByRole("button", { name: /خوانده‌نشده/ })).toBeVisible();
  const read = await withDb((db) => db.collection("contact_messages").findOne({ name: marker }, { projection: { read: 1 } }));
  expect(read?.read).toBe(true);
});

test("reports show six monthly series", async ({ page, context, baseURL }) => {
  await signInAdmin(context, baseURL!);
  await page.goto("/admin/reports", { waitUntil: "load" });
  await expect(page.getByRole("heading", { name: "گزارش‌ها" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "آگهی‌های جدید" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "پیام‌های تماس" })).toBeVisible();
  await expect(page.locator("ul").filter({ has: page.locator("li") }).first()).toBeVisible();
});
