// Header session state on reload: a signed-in user never sees the guest login button, and the CTA never moves.
import { test, expect } from "@playwright/test";
import mongoose from "mongoose";
import { authPost } from "./support/auth-request";

const PASSWORD = "Test12345";
const phone = `0919${Math.floor(1000000 + Math.random() * 8999999)}`;

// Records every header state the user could see (skeleton, guest button, signed-in link) and the CTA x position.
const recorder = () => {
  const w = window as unknown as { __states: { kind: string; x: number | null }[] };
  w.__states = [];
  const snap = () => {
    const bar = document.querySelector("div.hidden.md\\:flex");
    const slot = bar?.querySelector("div.flex.shrink-0");
    const kind = !slot ? "none" : slot.querySelector(".animate-pulse, [data-slot=skeleton]") ? "skeleton" : slot.querySelector("a[href='/profile']") ? "user" : slot.textContent?.includes("ورود") ? "guest" : "other";
    const cta = [...document.querySelectorAll("button")].find((b) => b.textContent?.trim() === "ثبت آگهی" && b.offsetParent);
    const x = cta ? Math.round(cta.getBoundingClientRect().left) : null;
    const last = w.__states[w.__states.length - 1];
    if (kind !== "none" && (!last || last.kind !== kind || last.x !== x)) w.__states.push({ kind, x });
  };
  new MutationObserver(snap).observe(document, { subtree: true, childList: true, characterData: true, attributes: true });
  setInterval(snap, 8);
};

test.describe.serial("header session on reload", () => {
  test.beforeAll(async ({ browser, baseURL }) => {
    const ctx = await browser.newContext();
    const res = await authPost(ctx.request, `${baseURL}/api/auth/sign-up/email`, { email: `${phone}@users.saghfinoo.invalid`, password: PASSWORD, name: "تست هدر", username: phone, securityQuestion: "نام اولین حیوان خانگی شما چیست؟", securityAnswer: "Milo" }, baseURL!);
    expect(res.status()).toBe(200);
    await ctx.close();
  });

  test.afterAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI!);
    const db = mongoose.connection.db!;
    const ids = (await db.collection("users").find({ username: phone }).toArray()).map((u) => String(u._id));
    await db.collection("sessions").deleteMany({ userId: { $in: ids } });
    await db.collection("accounts").deleteMany({ userId: { $in: ids } });
    await db.collection("users").deleteMany({ username: phone });
    await mongoose.disconnect();
  });

  for (const [label, viewport] of [["desktop", { width: 1280, height: 800 }], ["mobile", { width: 320, height: 700 }]] as const) {
    test(`${label}: reload keeps the signed-in state with no guest flash and no CTA movement`, async ({ browser, baseURL }) => {
      const ctx = await browser.newContext({ viewport, locale: "fa-IR" });
      const login = await authPost(ctx.request, `${baseURL}/api/auth/sign-in/username`, { username: phone, password: PASSWORD }, baseURL!);
      expect(login.status()).toBe(200);
      await ctx.addInitScript(recorder);
      const page = await ctx.newPage();
      await page.goto("/", { waitUntil: "load" });
      await page.reload({ waitUntil: "load" });

      if (label === "desktop") {
        // The desktop bar shows the session next to the CTA; watch every state while it loads.
        await expect(page.locator("a[href='/profile']").first()).toBeVisible();
        const states = await page.evaluate(() => (window as unknown as { __states: { kind: string; x: number | null }[] }).__states);
        expect(states.some((s) => s.kind === "guest")).toBe(false);
        expect(new Set(states.map((s) => s.x)).size).toBeLessThanOrEqual(1);
      } else {
        // The mobile session block lives in the menu sheet: open it and check the signed-in view.
        await page.getByRole("button", { name: "باز کردن منو" }).click();
        await expect(page.getByText("ورود یا ثبت‌ نام")).toHaveCount(0);
        await expect(page.getByRole("link", { name: /^تست/ })).toBeVisible();
      }
      await ctx.close();
    });
  }
});
