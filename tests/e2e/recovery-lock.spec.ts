// Recovery lock through the UI: five wrong answers, then the correct answer is refused.
// Creates a throwaway account with a random number and deletes it afterwards.
import { test, expect } from "@playwright/test";
import mongoose from "mongoose";

const phone = `0912${Math.floor(1000000 + Math.random() * 8999999)}`;
const PASSWORD = "Test12345";
const ANSWER = "Milo";

test.afterAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI!);
  const db = mongoose.connection.db!;
  const user = await db.collection("users").findOne({ username: phone });
  if (user) {
    await db.collection("sessions").deleteMany({ userId: String(user._id) });
    await db.collection("accounts").deleteMany({ userId: String(user._id) });
    await db.collection("users").deleteOne({ _id: user._id });
  }
  await mongoose.disconnect();
});

test("five wrong answers lock recovery", async ({ page, request, baseURL }) => {
  const signUp = await request.post(`${baseURL}/api/auth/sign-up/email`, {
    headers: { origin: baseURL!, "content-type": "application/json" },
    data: { email: `${phone}@users.saghfinoo.invalid`, password: PASSWORD, name: "تست قفل", username: phone, securityQuestion: "نام اولین حیوان خانگی شما چیست؟", securityAnswer: ANSWER },
  });
  expect(signUp.status()).toBe(200);

  await page.goto("/", { waitUntil: "load" });
  await page.getByRole("button", { name: "ورود" }).first().click();
  await page.locator('input[type="tel"]').first().fill(phone);
  await page.locator('label:has(input[type="checkbox"]) img').first().click({ force: true }).catch(() => {});
  await page.locator('form button[type="submit"]').first().click({ force: true });
  await page.getByText("فراموشی رمز", { exact: true }).click();

  const answer = page.getByPlaceholder("پاسخ سؤال امنیتی");
  await expect(answer).toBeVisible();

  const attempt = async (value: string) => {
    await answer.fill(value);
    await page.getByPlaceholder("رمز عبور جدید (حداقل ۸ حرف انگلیسی و عدد)").fill("NewPass123");
    await page.getByRole("button", { name: "تغییر رمز عبور" }).click({ force: true });
    // Let the server action settle before the next attempt.
    await page.waitForTimeout(1500);
  };

  for (let i = 0; i < 5; i++) {
    await attempt("wrong");
  }
  await attempt(ANSWER);
  // The lock message appears in a toast after the request settles.
  await expect.poll(() => page.getByText("تعداد تلاش‌ها", { exact: false }).count(), { timeout: 10_000 }).toBeGreaterThan(0);
});
