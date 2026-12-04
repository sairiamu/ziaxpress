import "server-only";
import { notFound } from "next/navigation";
import { getCurrentSeller, sellerStore } from "@/dev/fixtures/seller/store";
import { SellerApplicationStatus } from "@/config/statuses";

export function requireSeller(devSellerStatus?: string): string {
  const fixturesEnabled =
    process.env.NODE_ENV !== "production" || process.env.SELLER_FIXTURES === "1";
  if (!fixturesEnabled) {
    notFound();
  }
  const sellerId = getCurrentSeller();
  if (devSellerStatus && process.env.NODE_ENV !== "production") {
    if (["pending_review", "approved", "suspended"].includes(devSellerStatus)) {
      sellerStore.setSellerStatus(sellerId, devSellerStatus as SellerApplicationStatus);
    }
  }
  return sellerId;
}
