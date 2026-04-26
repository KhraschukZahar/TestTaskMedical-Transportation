import { Page } from "@playwright/test";
import { CarRental } from "./CarRental.js";

export class Pages {
  readonly carRentalPage = new CarRental(this.page);

  constructor(protected page: Page) {}
}
