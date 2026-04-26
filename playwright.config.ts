import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";

dotenv.config({ path: ".env", override: false });

dotenv.config({
  path: `./config/${process.env.ENVIRONMENT}.env`,
  override: false,
});

const headless = process.env.HEADLESS !== "false";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 5,

  reporter: [["html", { open: "never" }]],

  timeout: 600000,

  use: {
    baseURL: process.env.WEB_URL,
    headless,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    actionTimeout: 25000,

    locale: "en-US",
    timezoneId: "UTC",
    ignoreHTTPSErrors: true,

    extraHTTPHeaders: {
      "Accept-Language": "en-US,en;q=0.9",
    },
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});