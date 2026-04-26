import { expect, Locator } from "@playwright/test";
import { step } from "@src/utils/decorators/index.js";
import { Page } from "@playwright/test";
import { log } from "@src/utils/logger.js";

class PopupHandler {
  private locator: Locator;

  constructor() {
    this.locator = {} as Locator;
  }

  @step("Clicking on Popup element after it found Visible: _$")
  private async logClickContext(context: string) {
    log.info(`[${context}]: Found element visible and clicking it`);
  }

  public async performClick(locator: Locator, context: string) {
    this.locator = locator.first();
    await this.logClickContext(context);
    await this.locator.click({ force: true });
    try {
      await expect(locator).toBeHidden({ timeout: 5000 });
      log.info(`[${context}]: Element is hidden after click`);
    } catch (err) {
      log.warn(`[${context}]: Element is still visible after click`);
      try {
        if (await locator.isVisible()) {
          await this.locator.click({ force: true });
          await expect(locator).toBeHidden({ timeout: 4000 });
          log.info(`[${context}]: Element is hidden after second click`);
        }
      } catch (secondErr) {
        log.warn(`[${context}]: Failed to hide element after second attempt`);
      }
    }
  }
}

export async function setupLoaderHandlersHook(page: Page) {
  const popupHandler = new PopupHandler();
  const dismissSignInPopupButton = page.locator('button:has-text("Dismiss sign-in info"), [aria-label*="Dismiss"], button[type="button"]:has-text("Dismiss")').first();
  const dismissSignInSaveMoneyButton = page.locator('[data-testid="signin-modal-close"]');

  await page.addLocatorHandler(dismissSignInPopupButton, async () => {
  await popupHandler.performClick(dismissSignInPopupButton, "Dismiss Sign-In Info Popup");
});

  await page.addLocatorHandler(dismissSignInSaveMoneyButton, async () => {
  await popupHandler.performClick(dismissSignInSaveMoneyButton, "Dismiss Sign In Save Money Popup");
});
}
