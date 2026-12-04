import { SellerApplicationStatus } from "@/config/statuses";
import { StoreSettingsData } from "@/dev/fixtures/seller/store";

export type SettingsViewModel = {
  sellerId: string;
  sellerStatus: SellerApplicationStatus;
  slug: string;
  settings: StoreSettingsData;
};
