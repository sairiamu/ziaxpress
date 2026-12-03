import { describe, it, expect } from "vitest";
import {
  ORDER_STATUS,
  PAYMENT_STATUS,
  SELLER_APPLICATION_STATUS,
  PRODUCT_STATUS,
  STORE_STATUS,
} from "./statuses";

describe("Status Constants", () => {
  it("matches documented order statuses", () => {
    expect(ORDER_STATUS).toEqual([
      "placed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
      "expired",
    ]);
  });

  it("matches documented payment statuses", () => {
    expect(PAYMENT_STATUS).toEqual([
      "awaiting_payment",
      "submitted",
      "confirmed",
      "rejected",
      "expired",
    ]);
  });

  it("matches documented seller application statuses", () => {
    expect(SELLER_APPLICATION_STATUS).toEqual([
      "pending_review",
      "draft",
      "submitted",
      "in_review",
      "needs_info",
      "approved",
      "rejected",
      "suspended",
    ]);
  });

  it("matches documented product statuses", () => {
    expect(PRODUCT_STATUS).toEqual(["draft", "published", "unpublished", "removed", "expired"]);
  });

  it("matches documented store statuses", () => {
    expect(STORE_STATUS).toEqual(["draft", "active", "hidden", "suspended"]);
  });
});
