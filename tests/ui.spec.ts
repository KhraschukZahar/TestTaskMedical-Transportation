import { test, expect } from "@fixtures/common.fixture.js";

test.describe("Core booking flow - Car rental (e2e)", () => {
  test("Complete booking flow from search to checkout", async ({
    pages: { carRentalPage },
  }) => {
    await carRentalPage.navigate();
    await carRentalPage.setSearchParameters();
    await carRentalPage.clickSearchButton();
    await carRentalPage.clickViewDealButton();
    await carRentalPage.clickContinueOrGoToExtrasButton();
    await carRentalPage.clickGoToCheckoutButton();
    await carRentalPage.clickBookNowButton();

    await expect(await carRentalPage.getEmailError()).toBeVisible();

    await carRentalPage.fillEmail("test@example.com");

    await expect(await carRentalPage.getEmailError()).toBeHidden();
  });
});

test.describe("Car rental search results - filters", () => {
  test("Apply 'Large car' filter and verify results update", async ({
    pages: { carRentalPage },
  }) => {
    await carRentalPage.navigate();
    await carRentalPage.setSearchParameters();
    await carRentalPage.clickSearchButton();

    const initialCount = await carRentalPage.getResultsCount();

    await carRentalPage.applyLargeCarFilter();

    const filteredCount = await carRentalPage.getResultsCount();

    await expect(carRentalPage.getLargeCarFilterBadge()).toBeVisible();

    expect(filteredCount).toBeLessThan(initialCount);
  });
});

test.describe("Car rental search results - empty state", () => {
  test("Verify no cars available for far future date", async ({
    pages: { carRentalPage },
  }) => {
    await carRentalPage.navigate();
    await carRentalPage.setSearchParameters();

    await carRentalPage.openDatePicker();
    await carRentalPage.goToLastDate();

    await carRentalPage.selectDate("2027-10-01");
    await carRentalPage.clickSearchButton();

    await carRentalPage.waitForNoResults();

    await expect(carRentalPage.getNoResultsHeading()).toHaveText(
      "No cars available",
    );

    await expect(carRentalPage.getNoResultsContainer()).toBeVisible();
  });
});

test.describe("Customer Service Help modal", () => {
  test("Verify contact modal options", async ({ pages: { carRentalPage } }) => {
    await carRentalPage.navigate();
    await carRentalPage.openCustomerServiceHelp();

    await expect(carRentalPage.getContactModal()).toBeVisible();
    await expect(carRentalPage.getContactModalTitle()).toBeVisible();

    await expect(carRentalPage.getCarRentalOption()).toHaveText(
      "Car Rental Enquiry",
    );

    await expect(carRentalPage.getAccommodationOption()).toHaveText(
      "Accommodation Enquiry",
    );
  });
});
