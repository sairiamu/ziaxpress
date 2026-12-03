import type { BadgeVariant } from "@/components/ui/badge";
import type {
  OrderStatus,
  PaymentStatus,
  SellerApplicationStatus,
  ProductStatus,
  StoreStatus,
} from "./statuses";

export const PAYMENT_STATUS_BADGE = {
  awaiting_payment: "warning",
  submitted: "info",
  confirmed: "success",
  rejected: "danger",
  expired: "neutral",
} satisfies Record<PaymentStatus, BadgeVariant>;

export const ORDER_STATUS_BADGE = {
  placed: "neutral",
  processing: "info",
  shipped: "info",
  delivered: "success",
  cancelled: "danger",
  expired: "neutral",
} satisfies Record<OrderStatus, BadgeVariant>;

export const SELLER_APPLICATION_STATUS_BADGE = {
  pending_review: "warning",
  draft: "neutral",
  submitted: "info",
  in_review: "info",
  needs_info: "warning",
  approved: "success",
  rejected: "danger",
  suspended: "danger",
} satisfies Record<SellerApplicationStatus, BadgeVariant>;

export const PRODUCT_STATUS_BADGE = {
  draft: "neutral",
  published: "success",
  unpublished: "neutral",
  removed: "danger",
  expired: "warning",
} satisfies Record<ProductStatus, BadgeVariant>;

export const STORE_STATUS_BADGE = {
  draft: "neutral",
  active: "success",
  hidden: "neutral",
  suspended: "danger",
} satisfies Record<StoreStatus, BadgeVariant>;
