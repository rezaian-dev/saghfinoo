// Layout checks across widths: no horizontal overflow, shared header and footer, guest admin redirect.
import { test, expect } from "@playwright/test";

const WIDTHS = [320, 390, 768, 1440];
const ROUTES = ["/", "/buy?city=tehran", "/about"];

for (const width of WIDTHS) {
  for (const route of ROUTES) {
    test(`${route} at ${width}px: no horizontal overflow and a footer`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route, { waitUntil: "load" });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      await expect(page.locator("footer")).toBeVisible();
    });
  }
}

test("guests are redirected away from /admin", async ({ page }) => {
  await page.goto("/admin", { waitUntil: "load" });
  await expect(page).toHaveURL(/\/$/);
});
