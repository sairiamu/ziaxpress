import { ProductStatus } from "@/config/statuses";
import { ProductVariant } from "@/dev/fixtures/seller/store";

export type ProductRowViewModel = {
  id: string;
  title: string;
  brand: string;
  thumbnail: string;
  price: number;
  quantity: number;
  slug: string;
  status: ProductStatus;
  expiresAt: string | null;
  daysLeft: number | null;
  isExpired: boolean;
  isExpiringSoon: boolean;
  isPublic: boolean;
  variantsCount: number;
  variants?: ProductVariant[];
};

export type ProductsViewModel = {
  sellerId: string;
  sellerStatus: string;
  counts: {
    all: number;
    drafts: number;
    empty: number;
    lowStock: number;
    expired: number;
  };
  products: ProductRowViewModel[];
  currentTab: string;
  page: number;
  totalPages: number;
};
