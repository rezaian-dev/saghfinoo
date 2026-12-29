// Admin flows through the real UI: sign in as a temporary admin, then edit, search, create and delete news.
// Each test creates and deletes its own account; edited and created records are restored or removed in `finally`.
import { test, expect, type BrowserContext } from "@playwright/test";
import mongoose from "mongoose";

const PASSWORD = "Admin12345";
const phones: string[] = [];

function newPhone() {
  const phone = `0913${Math.floor(1000000 + Math.random() * 8999999)}`;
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

// Creates an account, promotes it to admin and signs in on the shared context.
async function signInAdmin(context: BrowserContext, baseURL: string) {
  const phone = newPhone();
  const signUp = await context.request.post(`${baseURL}/api/auth/sign-up/email`, {
    headers: { origin: baseURL, "content-type": "application/json" },
    data: { email: `${phone}@users.saghfinoo.invalid`, password: PASSWORD, name: "مدیر تست", username: phone, securityQuestion: "q", securityAnswer: "a" },
  });
  expect(signUp.status()).toBe(200);
  await withDb((db) => db.collection("users").updateOne({ username: phone }, { $set: { role: "admin" } }));
  const signIn = await context.request.post(`${baseURL}/api/auth/sign-in/username`, {
    headers: { origin: baseURL, "content-type": "application/json" },
    data: { username: phone, password: PASSWORD },
  });
  expect(signIn.status()).toBe(200);
}

test.afterAll(async () => {
  if (phones.length === 0) return;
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

test("admin edits a news title and finds it by search", async ({ page, context, baseURL }) => {
  await signInAdmin(context, baseURL!);
  const original = await withDb((db) => db.collection("news_articles").findOne({ id: 1 }, { projection: { title: 1 } }));
  expect(original).not.toBeNull();
  const marker = `تست ویرایش ${Date.now()}`;

  try {
    await page.goto("/admin", { waitUntil: "load" });
    await expect(page.getByRole("heading", { name: "داشبورد" })).toBeVisible();

    await page.goto("/admin/news/1", { waitUntil: "load" });
    await page.getByLabel(/عنوان خبر/).fill(marker);
    await page.getByRole("button", { name: "ذخیره تغییرات" }).click();
    await expect(page).toHaveURL(/\/admin\/news$/);
    await expect(page.getByText("تغییرات ذخیره شد")).toBeVisible();

    await page.goto(`/admin/news?q=${encodeURIComponent(marker)}`, { waitUntil: "load" });
    await expect(page.getByRole("link", { name: /ویرایش/ }).first()).toBeVisible();
    await expect(page.getByText(marker).first()).toBeVisible();
  } finally {
    await withDb((db) => db.collection("news_articles").updateOne({ id: 1 }, { $set: { title: original!.title } }));
  }
});

test("admin creates a news item and deletes it", async ({ page, context, baseURL }) => {
  await signInAdmin(context, baseURL!);
  const marker = `تست ایجاد ${Date.now()}`;

  try {
    await page.goto("/admin/news/new", { waitUntil: "load" });
    await page.getByLabel(/عنوان خبر/).fill(marker);
    await page.locator("select[name=category]").selectOption({ index: 0 });
    await page.getByLabel(/مسیر تصویر/).fill("images/news/housing-news-4.webp");
    await page.getByRole("button", { name: "ثبت", exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/news$/);

    await page.goto(`/admin/news?q=${encodeURIComponent(marker)}`, { waitUntil: "load" });
    await expect(page.getByText(marker).first()).toBeVisible();

    await page.locator('button[aria-label^="حذف"]').filter({ visible: true }).first().click();
    await page.getByRole("alertdialog").getByRole("button", { name: "حذف", exact: true }).click();
    await expect(page.getByText(marker)).toHaveCount(0);
  } finally {
    await withDb((db) => db.collection("news_articles").deleteMany({ title: marker }));
  }
});

test("guest is redirected away from the create page", async ({ page }) => {
  await page.goto("/admin/news/new", { waitUntil: "load" });
  await expect(page).not.toHaveURL(/\/admin\/news\/new/);
});
