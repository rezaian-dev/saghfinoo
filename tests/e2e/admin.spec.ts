// Admin flows through the real UI: sign in as a temporary admin, then edit, search, create and delete news.
// Each test creates and deletes its own account; edited and created records are restored or removed in `finally`.
import { test, expect, type APIRequestContext, type BrowserContext } from "@playwright/test";
import mongoose from "mongoose";

const PASSWORD = "Admin12345";
const phones: string[] = [];

// Sign-in and sign-up are rate-limited per IP; allow time for back-off retries.
test.setTimeout(240_000);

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

// Auth endpoints are rate-limited per IP; retry a 429 after a short back-off.
async function postWithRetry(request: APIRequestContext, url: string, data: unknown, headers: Record<string, string>) {
  for (let attempt = 0; ; attempt++) {
    const res = await request.post(url, { headers, data });
    if (res.status() !== 429 || attempt >= 20) return res;
    await new Promise((r) => setTimeout(r, 4000)); // auth limiter window is about 10 seconds
  }
}

// One temporary admin account for this file: created and promoted once, then signed in per test.
let adminPhone = "";
test.beforeAll(async ({ request, baseURL }) => {
  adminPhone = newPhone();
  const signUp = await postWithRetry(request, `${baseURL}/api/auth/sign-up/email`, { email: `${adminPhone}@users.saghfinoo.invalid`, password: PASSWORD, name: "مدیر تست", username: adminPhone, securityQuestion: "q", securityAnswer: "a" }, { origin: baseURL!, "content-type": "application/json" });
  expect(signUp.status()).toBe(200);
  await withDb((db) => db.collection("users").updateOne({ username: adminPhone }, { $set: { role: "admin" } }));
});

// Signs the shared admin in on the given browser context.
async function signInAdmin(context: BrowserContext, baseURL: string) {
  const signIn = await postWithRetry(context.request, `${baseURL}/api/auth/sign-in/username`, { username: adminPhone, password: PASSWORD }, { origin: baseURL, "content-type": "application/json" });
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
  const original = await withDb((db) => db.collection("news_articles").findOne({ id: 8 }, { projection: { title: 1 } }));
  expect(original).not.toBeNull();
  const marker = `تست ویرایش ${Date.now()}`;

  try {
    await page.goto("/admin", { waitUntil: "load" });
    await expect(page.getByRole("heading", { name: "داشبورد" })).toBeVisible();

    await page.goto("/admin/news/8", { waitUntil: "load" });
    await page.getByLabel(/عنوان خبر/).fill(marker);
    await page.getByRole("button", { name: "ذخیره تغییرات" }).click();
    await expect(page).toHaveURL(/\/admin\/news$/);
    await expect(page.getByText("تغییرات ذخیره شد")).toBeVisible();

    await page.goto(`/admin/news?q=${encodeURIComponent(marker)}`, { waitUntil: "load" });
    await expect(page.getByRole("link", { name: /ویرایش/ }).first()).toBeVisible();
    await expect(page.getByText(marker).first()).toBeVisible();
  } finally {
    await withDb((db) => db.collection("news_articles").updateOne({ id: 8 }, { $set: { title: original!.title } }));
  }
});

test("admin creates a news item and deletes it", async ({ page, context, baseURL }) => {
  await signInAdmin(context, baseURL!);
  const marker = `تست ایجاد ${Date.now()}`;

  try {
    await page.goto("/admin/news/new", { waitUntil: "load" });
    await page.getByLabel(/عنوان خبر/).fill(marker);
    await page.getByRole("combobox", { name: /دسته/ }).click();
    await page.getByRole("option").first().click();
    await page.getByLabel(/مسیر تصویر/).fill("images/news/housing-news-4.webp");
    await page.getByLabel(/نشانی انگلیسی/).fill(`test-news-${Date.now()}`);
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

test("admin publishes an article with a Markdown body and sees it on the public page", async ({ page, context, baseURL }) => {
  await signInAdmin(context, baseURL!);
  const marker = `مقاله تست ${Date.now()}`;

  try {
    await page.goto("/admin/news/new", { waitUntil: "load" });
    await page.getByLabel(/عنوان خبر/).fill(marker);
    await page.getByRole("combobox", { name: /وضعیت انتشار/ }).click();
    await page.getByRole("option", { name: "منتشر شده", exact: true }).click();
    await page.getByRole("combobox", { name: /دسته/ }).click();
    await page.getByRole("option", { name: "مسکن", exact: true }).click();
    await page.getByLabel(/مسیر تصویر/).fill("images/news/housing-news-4.webp");
    await page.getByLabel(/نشانی انگلیسی/).fill(`test-news-${Date.now()}`);
    await page.getByLabel(/خلاصه/).fill("خلاصه مقاله تست");
    await page.getByLabel(/متن مقاله/).fill("## بخش یک\n\nمتن **پررنگ** مقاله.\n\n- مورد اول\n- مورد دوم");
    await expect(page.getByRole("heading", { name: "بخش یک", level: 3 })).toBeVisible();
    await page.getByRole("button", { name: "ثبت", exact: true }).click();
    await expect(page).toHaveURL(/\/admin\/news$/);

    const saved = await withDb((db) => db.collection("news_articles").findOne({ title: marker }, { projection: { id: 1, status: 1, publishedAt: 1 } }));
    expect(saved?.status).toBe("published");
    expect(saved?.publishedAt).toBeTruthy();

    await page.goto(`/news/${saved!.id}`, { waitUntil: "load" });
    await expect(page.getByRole("heading", { name: marker, level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "بخش یک", level: 3 })).toBeVisible();
    await expect(page.locator("strong", { hasText: "پررنگ" })).toBeVisible();

    await page.goto("/news", { waitUntil: "load" });
    await expect(page.getByText(marker).first()).toBeVisible();
  } finally {
    await withDb((db) => db.collection("news_articles").deleteMany({ title: marker }));
  }
});

test("guest is redirected away from the create page", async ({ page }) => {
  await page.goto("/admin/news/new", { waitUntil: "load" });
  await expect(page).not.toHaveURL(/\/admin\/news\/new/);
});
