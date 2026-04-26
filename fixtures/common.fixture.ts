import { test as base, expect, Page, request } from "@playwright/test";
import dotenv from "dotenv";
import { APIManager } from "@src/api/APIManager.js";
import { Pages } from "@src/pages/index.js";
import { setupLoaderHandlersHook } from "hooks/handler.setup.js";

dotenv.config({ path: ".env", override: false });
dotenv.config({
  path: `./config/${process.env.ENVIRONMENT}.env`,
  override: false,
});

interface IFixture {
  calculator: (a: number, b: number) => number;
  pages: Pages;
  nohandlerpage: Page;
  disableHandlers: boolean;
  apiManager: APIManager;
}

export const test = base.extend<IFixture>({
  disableHandlers: [false, { option: true }],

  calculator: async ({}, use) => {
    await use((a: number, b: number) => a + b);
  },

  pages: async ({ page }, use) => {
    await use(new Pages(page));
  },

  nohandlerpage: async ({ page }, use) => {
    await use(page);
  },

  apiManager: async ({}, use) => {
    const context = await request.newContext({
      baseURL: process.env.WEB_API,
    });

    const apiManager = new APIManager(context);

    await use(apiManager);

    await context.dispose();
  },

  page: async ({ context }, use) => {
    await context.addInitScript(() => {
      Object.defineProperty(navigator, "language", {
        get: () => "en-US",
      });

      Object.defineProperty(navigator, "languages", {
        get: () => ["en-US"],
      });
    });

    const page = await context.newPage();

    await setupLoaderHandlersHook(page);

    await use(page);
  },
});

export { expect };