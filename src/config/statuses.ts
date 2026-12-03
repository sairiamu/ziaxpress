/**
 * @source docs/SPECS/06_ORDERS.md, 07_PAYMENTS_MANUAL.md, 02_SELLER_APPLICATION.md, 04_CATALOGUE_AND_INVENTORY.md, 03_STORES.md
 * @status AGREED / PROPOSED
 * @provisional see Q-010 and the final order status list
 */
export const ORDER_STATUS = [
  "placed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "expired",
] as const;
export type OrderStatus = (typeof ORDER_STATUS)[number];

export const PAYMENT_STATUS = [
  "awaiting_payment",
  "submitted",
  "confirmed",
  "rejected",
  "expired",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUS)[number];

export const SELLER_APPLICATION_STATUS = [
  "pending_review",
  "draft",
  "submitted",
  "in_review",
  "needs_info",
  "approved",
  "rejected",
  "suspended",
] as const;
export type SellerApplicationStatus = (typeof SELLER_APPLICATION_STATUS)[number];

export const PRODUCT_STATUS = ["draft", "published", "unpublished", "removed", "expired"] as const;
export type ProductStatus = (typeof PRODUCT_STATUS)[number];

export const STORE_STATUS = ["draft", "active", "hidden", "suspended"] as const;
export type StoreStatus = (typeof STORE_STATUS)[number];
