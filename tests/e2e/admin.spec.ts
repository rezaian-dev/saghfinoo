// Admin editing through the real UI: sign in as a temporary admin, edit a news title, search for it, restore it.
// Creates and deletes its own account; restores the edited title even when an assertion fails.
import { test, expect } from "@playwright/test";
import mongoose from "mongoose";

const phone = `0913${Math.floor(1000000 + Math.random() * 8999999)}`;
const PASSWORD = "Admin12345";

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
    if (!user) return;
    await db.collection("sessions").deleteMany({ userId: String(user._id) });
    await db.collection("accounts").deleteMany({ userId: String(user._id) });
    await db.collection("users").deleteOne({ _id: user._id });
  });
});

test("admin edits a news title and finds it by search", async ({ page, context, baseURL }) => {
  const signUp = await context.request.post(`${baseURL}/api/auth/sign-up/email`, {
    headers: { origin: baseURL!, "content-type": "application/json" },
    data: { email: `${phone}@users.saghfinoo.invalid`, password: PASSWORD, name: "مدیر تست", username: phone, securityQuestion: "q", securityAnswer: "a" },
  });
  expect(signUp.status()).toBe(200);
  await withDb((db) => db.collection("users").updateOne({ username: phone }, { $set: { role: "admin" } }));

  const signIn = await context.request.post(`${baseURL}/api/auth/sign-in/username`, {
    headers: { origin: baseURL!, "content-type": "application/json" },
    data: { username: phone, password: PASSWORD },
  });
  expect(signIn.status()).toBe(200);

  const original = await withDb((db) => db.collection("news_articles").findOne({ id: 1 }, { projection: { title: 1 } }));
  expect(original).not.toBeNull();
  const marker = `تست ویرایش ${Date.now()}`;

  try {
    await page.goto("/admin", { waitUntil: "load" });
    await expect(page.getByRole("heading", { name: "داشبورد" })).toBeVisible();

    await page.goto("/admin/news?q=", { waitUntil: "load" });
    await page.goto("/admin/news/1", { waitUntil: "load" });
    await page.getByLabel(/عنوان خبر/).fill(marker);
    await page.getByRole("button", { name: "ذخیره تغییرات" }).click();
    await expect(page.getByRole("status")).toHaveText("تغییرات ذخیره شد");

    await page.goto(`/admin/news?q=${encodeURIComponent(marker)}`, { waitUntil: "load" });
    await expect(page.getByRole("link", { name: /ویرایش/ }).first()).toBeVisible();
    await expect(page.getByText(marker)).toBeVisible();
  } finally {
    await withDb((db) => db.collection("news_articles").updateOne({ id: 1 }, { $set: { title: original!.title } }));
  }
});
