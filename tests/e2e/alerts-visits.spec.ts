// Saved-search alerts and visit requests across two accounts: buyer asks, owner accepts, both sides see it.
// The listing is a copy of a sample record owned by a throwaway account; all test data is removed afterwards.
import { test, expect, type APIRequestContext, type BrowserContext } from "@playwright/test";
import mongoose from "mongoose";

const PASSWORD = "Test12345";
const ANSWER = "Milo";
const suffix = Math.floor(1000000 + Math.random() * 8999999);
const buyerPhone = `0913${suffix}`;
const ownerPhone = `0912${suffix}`;
const searcherPhone = `0914${suffix}`;
const phones = [buyerPhone, ownerPhone, searcherPhone];
const LISTING_ID = 900000 + (suffix % 90000);

async function signUp(request: APIRequestContext, baseURL: string, phone: string, name: string) {
  const res = await request.post(`${baseURL}/api/auth/sign-up/email`, {
    headers: { origin: baseURL, "content-type": "application/json" },
    data: { email: `${phone}@users.saghfinoo.invalid`, password: PASSWORD, name, username: phone, securityQuestion: "نام اولین حیوان خانگی شما چیست؟", securityAnswer: ANSWER },
  });
  expect(res.status()).toBe(200);
}

async function signIn(context: BrowserContext, baseURL: string, phone: string) {
  const res = await context.request.post(`${baseURL}/api/auth/sign-in/username`, {
    headers: { origin: baseURL, "content-type": "application/json" },
    data: { username: phone, password: PASSWORD },
  });
  expect(res.status()).toBe(200);
}

test.describe.serial("alerts and visit requests", () => {
  let ownerId = "";

  test.beforeAll(async ({ browser, baseURL }) => {
    const ctx = await browser.newContext();
    await signUp(ctx.request, baseURL!, ownerPhone, "مالک تست");
    await ctx.close();

    await mongoose.connect(process.env.MONGODB_URI!);
    const db = mongoose.connection.db!;
    ownerId = String((await db.collection("users").findOne({ username: ownerPhone }))!._id);
    const sample = (await db.collection("listings").findOne({ id: 1 }))!;
    const { _id, sampleKey, ...copy } = sample;
    void _id;
    void sampleKey;
    await db.collection("listings").insertOne({ ...copy, id: LISTING_ID, ownerId, isSample: false, transactionType: "buy", city: "tehran" });
    await mongoose.disconnect();
  });

  test.afterAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI!);
    const db = mongoose.connection.db!;
    const ids = (await db.collection("users").find({ username: { $in: phones } }).toArray()).map((u) => String(u._id));
    await db.collection("visit_requests").deleteMany({ $or: [{ buyerId: { $in: ids } }, { ownerId: { $in: ids } }] });
    await db.collection("notifications").deleteMany({ userId: { $in: ids } });
    await db.collection("saved_searches").deleteMany({ userId: { $in: ids } });
    await db.collection("sessions").deleteMany({ userId: { $in: ids } });
    await db.collection("accounts").deleteMany({ userId: { $in: ids } });
    await db.collection("users").deleteMany({ username: { $in: phones } });
    await db.collection("listings").deleteOne({ id: LISTING_ID, isSample: false });
    await mongoose.disconnect();
  });

  test("buyer requests a visit and the owner accepts it", async ({ browser, baseURL }) => {
    const buyer = await browser.newContext();
    await signUp(buyer.request, baseURL!, buyerPhone, "خریدار تست");
    const buyerPage = await buyer.newPage();
    await buyerPage.goto(`/realestate/${LISTING_ID}`, { waitUntil: "load" });
    await buyerPage.getByRole("button", { name: "انتخاب روز و بازه" }).click();
    const form = buyerPage.getByRole("form", { name: "درخواست بازدید" });
    await expect(form).toBeVisible();

    // First available day, morning slot.
    await form.getByRole("combobox").click();
    await buyerPage.getByRole("option").first().click();
    await form.getByLabel("صبح (۹ تا ۱۲)").check();
    await form.getByRole("button", { name: "ثبت درخواست بازدید" }).click();
    await expect(buyerPage.getByText("درخواست بازدید ثبت شد")).toBeVisible();

    // Owner sees it as incoming and accepts.
    const ownerCtx = await browser.newContext();
    await signIn(ownerCtx, baseURL!, ownerPhone);
    const ownerPage = await ownerCtx.newPage();
    await ownerPage.goto("/profile/visits", { waitUntil: "load" });
    await expect(ownerPage.getByText("در انتظار")).toBeVisible();
    await ownerPage.getByRole("button", { name: "تأیید", exact: true }).click();
    await expect(ownerPage.getByText("تأیید شده")).toBeVisible();
    await ownerCtx.close();

    // Buyer sees the accepted visit and the notification.
    await buyerPage.goto("/profile/visits", { waitUntil: "load" });
    await buyerPage.getByRole("tab", { name: "ارسالی" }).click();
    await expect(buyerPage.getByText("تأیید شده")).toBeVisible();
    await buyerPage.goto("/profile/alerts", { waitUntil: "load" });
    await expect(buyerPage.getByText("درخواست بازدید شما تأیید شد")).toBeVisible();
    await buyer.close();
  });

  test("saved search appears in alerts and can be removed", async ({ browser, baseURL }) => {
    const ctx = await browser.newContext();
    await signUp(ctx.request, baseURL!, searcherPhone, "جستجوگر تست");
    const page = await ctx.newPage();
    await page.goto("/buy", { waitUntil: "load" });
    await page.getByRole("button", { name: "ذخیره این جستجو" }).click();
    await expect(page.getByText("جستجو ذخیره شد")).toBeVisible();

    await page.goto("/profile/alerts", { waitUntil: "load" });
    await expect(page.getByText("فروش همه ملک‌ها در تهران")).toBeVisible();
    await page.getByRole("button", { name: "حذف" }).first().click();
    await expect(page.getByText("فروش همه ملک‌ها در تهران")).toHaveCount(0);
    await ctx.close();
  });
});
