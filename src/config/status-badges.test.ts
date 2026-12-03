import { describe, it, expect } from "vitest";
import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  SELLER_APPLICATION_STATUS,
  PRODUCT_STATUS,
  STORE_STATUS,
} from "./statuses";
import {
  ORDER_STATUS_BADGE,
  PAYMENT_STATUS_BADGE,
  SELLER_APPLICATION_STATUS_BADGE,
  PRODUCT_STATUS_BADGE,
  STORE_STATUS_BADGE,
} from "./status-badges";

describe("Status Badge Mappings", () => {
  it("maps every order status", () => {
    for (const status of ORDER_STATUS) {
      expect(ORDER_STATUS_BADGE[status]).toBeDefined();
    }
  });

  it("maps every payment status", () => {
    for (const status of PAYMENT_STATUS) {
      expect(PAYMENT_STATUS_BADGE[status]).toBeDefined();
    }
  });

  it("maps every seller application status", () => {
    for (const status of SELLER_APPLICATION_STATUS) {
      expect(SELLER_APPLICATION_STATUS_BADGE[status]).toBeDefined();
    }
  });

  it("maps every product status", () => {
    for (const status of PRODUCT_STATUS) {
      expect(PRODUCT_STATUS_BADGE[status]).toBeDefined();
    }
  });

  it("maps every store status", () => {
    for (const status of STORE_STATUS) {
      expect(STORE_STATUS_BADGE[status]).toBeDefined();
    }
  });
});
