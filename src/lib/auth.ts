import "server-only";
import { notFound } from "next/navigation";
import { getFixtureSeller, sellerStore } from "@/dev/fixtures/seller/store";
import { SellerApplicationStatus } from "@/config/statuses";

// FIXTURE ONLY: replace with ownership check bound to the authenticated user id before wiring persistent data.
export function requireFixtureSeller(devSellerStatus?: string): string {
  const fixturesEnabled =
    process.env.NODE_ENV !== "production" || process.env.SELLER_FIXTURES === "1";
  if (!fixturesEnabled) {
    notFound();
  }
  const sellerId = getFixtureSeller();
  if (devSellerStatus && process.env.NODE_ENV !== "production") {
    if (["pending_review", "approved", "suspended"].includes(devSellerStatus)) {
      sellerStore.setSellerStatus(sellerId, devSellerStatus as SellerApplicationStatus);
    }
  }
  return sellerId;
}
