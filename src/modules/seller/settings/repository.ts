import "server-only";
import { sellerStore } from "@/dev/fixtures/seller/store";
import { requireFixtureSeller } from "@/lib/auth";
import { SettingsViewModel } from "./view-models";

export async function getSettingsData(devSellerStatus?: string): Promise<SettingsViewModel> {
  const sellerId = requireFixtureSeller(devSellerStatus);
  const seller = sellerStore.getSeller(sellerId);
  const settings = sellerStore.getSettings(sellerId);

  return {
    sellerId,
    sellerStatus: seller.sellerStatus,
    slug: "mama-aisha-crafts",
    settings,
  };
}
