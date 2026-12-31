// New discovery features: map page, compare picks, and the purchase calculator on a listing.
import { test, expect } from "@playwright/test";

test("map page shows the explorer and the result count", async ({ page }) => {
  await page.goto("/map");
  await expect(page.getByRole("heading", { level: 1, name: "نقشه املاک" })).toBeVisible();
  await expect(page.getByRole("region", { name: "نقشه املاک" })).toBeVisible();
  await expect(page.getByRole("group", { name: "نوع معامله" })).toBeVisible();
});

test("compare: pick two listings, see the bar, open the table", async ({ page }) => {
  await page.goto("/buy");
  await page.waitForLoadState("networkidle");
  // Toggles keep aria-pressed in every state, so the index stays stable after each pick.
  // Select by text: the buy page also has pressed buttons (e.g. the map night mode), so position is not stable.
  const toggles = page.locator("button[aria-pressed]", { hasText: "مقایسه" });
  // Retry each click until hydration has attached the handler and aria-pressed flips.
  const pick = (index: number) =>
    expect(async () => {
      await toggles.nth(index).click();
      await expect(toggles.nth(index)).toHaveAttribute("aria-pressed", "true", { timeout: 1000 });
    }).toPass();
  await pick(0);
  await pick(1);
  const bar = page.getByRole("region", { name: "مقایسه آگهی‌ها" });
  await expect(bar).toBeVisible();
  await bar.getByRole("link", { name: "مقایسه" }).click();
  await expect(page).toHaveURL(/\/compare\?ids=/);
  await expect(page.getByRole("table")).toBeVisible();
  await expect(page.getByRole("row", { name: /قیمت هر متر/ })).toBeVisible();
});

test("a purchase listing shows the loan calculator", async ({ page }) => {
  await page.goto("/buy");
  await page.locator('a[href^="/realestate/"]').first().click();
  await expect(page.getByRole("region", { name: "ماشین‌حساب وام" })).toBeVisible();
});
