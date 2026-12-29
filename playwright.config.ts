// Playwright E2E config. Run `npm run build` first; the server is started with `npm run start` unless one is already running.
import { defineConfig, devices } from "@playwright/test";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  use: { baseURL: BASE_URL, ...devices["Desktop Chrome"], locale: "fa-IR" },
  webServer: { command: "npm run start", url: BASE_URL, reuseExistingServer: true, timeout: 120_000 },
});
