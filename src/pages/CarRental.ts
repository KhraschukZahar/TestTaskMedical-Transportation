import { expect, Page } from "@playwright/test";
import { BasePage } from "./BasePage.js";

export class CarRental extends BasePage {
  protected path = "cars";

  public dealPage?: Page;

  protected readonly pickupLocationSelector =
    '[name="pickup-location"][type="text"][placeholder="Airport, city, or station"]';

  protected readonly firstSuggestionSelector =
    '[role="listbox"] button:visible:first-of-type';

  protected readonly searchButtonSelector =
    "//div[@class='SearchBoxFramePrivate_submit']";

  protected readonly viewDealButtonSelector =
    '(//button[.//text()="View deal"])[1]';

  protected readonly continueButtonSelector = '//button[.//text()="Continue"]';

  protected readonly goToExtrasButtonSelector =
    '//button[.//text()="Go to extras"]';

  protected readonly goToCheckoutButtonSelector =
    '//button[.//text()="Go to checkout"]';

  protected readonly bookNowButtonSelector = '//button[.//text()="Book now"]';

  protected readonly emailInputSelector = 'input[type="email"]';

  protected readonly emailErrorSelector =
    'div[role="alert"]:has-text("Please enter a valid email address")';

  protected readonly resultsHeaderSelector = 'h1:has-text("cars available")';

  protected readonly largeCarFilterSelector =
    'button[aria-label="Show large cars"]';

  protected readonly largeCarBadgeSelector =
    'button[data-testid="filter-badge"]:has-text("Large car")';

  protected readonly pickupDateSelector =
    'button[aria-label="Choose Pick-up Date"]';

  protected readonly nextMonthButtonSelector =
    'button[aria-label="Following months"]';

  protected readonly noCarsMessageSelector =
    '[data-testid="no-search-results-heading"]';

  protected readonly noResultsContainerSelector =
    '[data-testid="no-results-container"]';

  protected readonly customerServiceHelpSelector =
    '[data-testid="header-help-center"]';

  protected readonly contactModalSelector =
    '[data-testid="contact-entry-modal"]';

  protected readonly modalTitleSelector =
    'h2:has-text("What would you like to contact us about?")';

  protected readonly carRentalOptionSelector =
    '[data-testid="contact-entry-modal__first_button"]';

  protected readonly accommodationOptionSelector =
    '[data-testid="contact-entry-modal__second_button"]';

  async navigate() {
    await this.page.goto(this.path);
  }

  async setSearchParameters() {
    await this.fill(
      this.pickupLocationSelector,
      "Brooklyn, Brooklyn, New York, United States",
    );

    await this.click(this.firstSuggestionSelector);
  }

  async clickSearchButton() {
    await Promise.all([
      this.page.waitForLoadState("domcontentloaded"),
      this.page.locator(this.searchButtonSelector).click(),
    ]);

    await this.page.reload({ waitUntil: "domcontentloaded" });
  }

  async getResultsCount(): Promise<number> {
    const text = await this.page
      .locator(this.resultsHeaderSelector)
      .textContent();
    return Number(text?.match(/\d+/)?.[0]);
  }

  async applyLargeCarFilter(): Promise<void> {
    const filter = this.page.locator(this.largeCarFilterSelector);

    const before = await this.getResultsCount();

    await filter.click();

    await expect
      .poll(() => this.getResultsCount(), { timeout: 15000 })
      .not.toBe(before);
  }

  getLargeCarFilterBadge() {
    return this.page.locator(this.largeCarBadgeSelector);
  }

  async clickViewDealButton(): Promise<Page> {
    const button = this.page.locator(this.viewDealButtonSelector);

    const [newPage] = await Promise.all([
      this.page.waitForEvent("popup"),
      button.click(),
    ]);

    await newPage.waitForLoadState("domcontentloaded");

    this.dealPage = newPage;

    return newPage;
  }

  async clickContinueOrGoToExtrasButton(): Promise<void> {
    const page = this.dealPage ?? this.page;

    const continueBtn = page.locator(this.continueButtonSelector).first();
    const extrasBtn = page.locator(this.goToExtrasButtonSelector).first();

    await Promise.race([
      continueBtn
        .waitFor({ state: "visible", timeout: 5000 })
        .then(() => continueBtn.click()),
      extrasBtn
        .waitFor({ state: "visible", timeout: 5000 })
        .then(() => extrasBtn.click()),
    ]);
  }

  async clickGoToCheckoutButton(): Promise<void> {
    const page = this.dealPage ?? this.page;

    const button = page.locator(this.goToCheckoutButtonSelector).first();

    await button.waitFor({ state: "visible" });
    await button.scrollIntoViewIfNeeded();

    await button.click();
  }

  async clickBookNowButton(): Promise<void> {
    const page = this.dealPage ?? this.page;

    const button = page.locator(this.bookNowButtonSelector).first();

    await button.waitFor({ state: "visible" });
    await button.scrollIntoViewIfNeeded();

    await button.click();
  }

  getEmailError() {
    const page = this.dealPage ?? this.page;
    return page.locator(this.emailErrorSelector);
  }

  async fillEmail(email: string): Promise<void> {
    const page = this.dealPage ?? this.page;
    await page.locator(this.emailInputSelector).fill(email);
  }

  async openDatePicker() {
    await this.page.locator(this.pickupDateSelector).click();

    await this.page.waitForSelector("[data-date]", {
      state: "attached",
      timeout: 10000,
    });
  }

  async goToLastDate(): Promise<void> {
    const nextBtn = this.page.locator(this.nextMonthButtonSelector);
    while (await nextBtn.isVisible()) {
      const disabled = await nextBtn.getAttribute("disabled");
      if (disabled !== null) break;
      await nextBtn.click();
      await this.page.waitForTimeout(300);
    }
  }

  async selectDate(date: string): Promise<void> {
    const day = this.page.locator(`[role="checkbox"][data-date="${date}"]`);

    await expect
      .poll(
        async () => {
          return await day.count();
        },
        { timeout: 10000 },
      )
      .toBe(1);

    await expect(day).toBeVisible();
    await expect(day).toBeEnabled();

    await day.scrollIntoViewIfNeeded();

    await this.page.waitForLoadState("domcontentloaded");

    await day.click();
  }

  async waitForNoResults(): Promise<void> {
    await Promise.all([
      this.page.waitForLoadState("networkidle"),
      this.getNoResultsContainer().waitFor({ state: "visible" }),
    ]);
  }

  getNoResultsHeading() {
    return this.page.locator(this.noCarsMessageSelector);
  }

  getNoResultsContainer() {
    return this.page.locator(this.noResultsContainerSelector);
  }

  async openCustomerServiceHelp(): Promise<void> {
    const link = this.page.getByTestId("header-help-center");

    await link.click();

    await this.page.waitForLoadState("domcontentloaded");
  }

  getContactModal() {
    return this.page.locator('[data-testid="contact-entry-modal"]');
  }

  getContactModalTitle() {
    return this.page.locator(
      'h2:has-text("What would you like to contact us about?")',
    );
  }

  getCarRentalOption() {
    return this.page.locator(
      '[data-testid="contact-entry-modal__first_button"]',
    );
  }

  getAccommodationOption() {
    return this.page.locator(
      '[data-testid="contact-entry-modal__second_button"]',
    );
  }
}
