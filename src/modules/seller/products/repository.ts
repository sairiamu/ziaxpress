import "server-only";
import {
  sellerStore,
  getFixtureSeller,
  StockMovementItem,
  ProductOption,
  ProductVariant,
} from "@/dev/fixtures/seller/store";
import { CATEGORIES } from "@/dev/fixtures/seller/categories";
import { LIMITS } from "@/config/limits";
import { ProductStatus } from "@/config/statuses";
import { ProductsViewModel, ProductRowViewModel } from "./view-models";
import { isProductPublic } from "./visibility";

export type ProductFormCategory = {
  id: string;
  name: string;
};

export type ProductFormModel = {
  categories: ProductFormCategory[];
  sellerApproved: boolean;
  listingDurationDays: number;
  mode: "create" | "edit" | "duplicate";
  productId?: string;
  product?: {
    id: string;
    title: string;
    description: string;
    category: string;
    brand: string;
    price: number;
    quantity: number;
    slug: string;
    status: ProductStatus;
    expiresAt: string | null;
    createdAt: string;
    thumbnail: string;
    isExpired: boolean;
    daysLeft: number | null;
    isPublic: boolean;
    options?: ProductOption[];
    variants?: ProductVariant[];
  };
  movements?: StockMovementItem[];
};

export async function getProductFormModel(
  locale: string = "en",
  productId?: string,
  mode: "create" | "edit" | "duplicate" = "create",
  now: number = Date.now()
): Promise<ProductFormModel> {
  const currentSellerId = sellerStore.getFixtureSellerId();
  const seller = sellerStore.getSeller(currentSellerId);
  const sellerApproved = seller.sellerStatus === "approved";

  const categories = CATEGORIES.map((c) => ({
    id: c.id,
    name: locale === "sw" ? c.nameSw : c.nameEn,
  }));

  let productData;
  let movements: StockMovementItem[] = [];

  if (productId) {
    const raw = sellerStore.getProduct(currentSellerId, productId);
    if (raw) {
      const copySuffix = locale === "sw" ? " (nakala)" : " (copy)";
      const title = mode === "duplicate" ? `${raw.title}${copySuffix}` : raw.title;
      const status = mode === "duplicate" ? "draft" : raw.status;

      const expiresAtMs = raw.expiresAt ? new Date(raw.expiresAt).getTime() : null;
      const isExpired = expiresAtMs !== null && expiresAtMs < now;
      const daysLeft =
        expiresAtMs !== null ? Math.ceil((expiresAtMs - now) / (1000 * 60 * 60 * 24)) : null;
      const isPublic = isProductPublic(raw.status, raw.expiresAt, now);

      productData = {
        id: raw.id,
        title,
        description: raw.description || "",
        category: categories[0]?.id || "",
        brand: raw.brand,
        price: raw.price,
        quantity: raw.quantity,
        slug: raw.slug,
        status,
        expiresAt: mode === "duplicate" ? null : raw.expiresAt,
        createdAt: raw.createdAt,
        thumbnail: raw.thumbnail,
        isExpired,
        daysLeft,
        isPublic,
        options: raw.options,
        variants: raw.variants,
      };

      if (mode === "edit") {
        movements = sellerStore.getStockMovements(currentSellerId, productId);
      }
    }
  }

  return {
    categories,
    sellerApproved,
    listingDurationDays: LIMITS.listingDurationDays,
    mode,
    productId,
    product: productData,
    movements,
  };
}

export async function getProductsData(
  sellerId: string = getFixtureSeller(),
  params: { tab?: string; q?: string; sort?: string; page?: string } = {},
  now: number = Date.now()
): Promise<ProductsViewModel> {
  const seller = sellerStore.getSeller(sellerId);
  const rawProducts = sellerStore.getProducts(sellerId);

  const tab = params.tab || "all";
  const query = (params.q || "").toLowerCase().trim();
  const sort = params.sort || "newest";
  const page = parseInt(params.page || "1", 10);
  const pageSize = 10;

  const mapped: ProductRowViewModel[] = rawProducts.map((p) => {
    const expiresAtMs = p.expiresAt ? new Date(p.expiresAt).getTime() : null;
    const isExpired = expiresAtMs !== null && expiresAtMs < now;
    const daysLeft =
      expiresAtMs !== null ? Math.ceil((expiresAtMs - now) / (1000 * 60 * 60 * 24)) : null;
    const isExpiringSoon = daysLeft !== null && daysLeft <= 7 && daysLeft >= 0;
    const isPublic = isProductPublic(p.status, p.expiresAt, now);

    return {
      id: p.id,
      title: p.title,
      brand: p.brand,
      thumbnail: p.thumbnail,
      price: p.price,
      quantity: p.quantity,
      slug: p.slug,
      status: p.status,
      expiresAt: p.expiresAt,
      daysLeft,
      isExpired,
      isExpiringSoon,
      isPublic,
      variantsCount: p.variants ? p.variants.filter((v) => v.enabled).length : 0,
      variants: p.variants,
    };
  });

  const allCount = mapped.length;
  const draftsCount = mapped.filter((p) => p.status === "draft").length;
  const emptyCount = mapped.filter((p) => p.quantity === 0).length;
  const lowStockCount = mapped.filter((p) => p.quantity > 0 && p.quantity <= 5).length;
  const expiredCount = mapped.filter((p) => p.isExpired).length;

  const filtered = mapped.filter((p) => {
    if (tab === "drafts" && p.status !== "draft") return false;
    if (tab === "empty" && p.quantity !== 0) return false;
    if (tab === "low" && (p.quantity === 0 || p.quantity > 5)) return false;
    if (tab === "expired" && !p.isExpired) return false;

    if (query) {
      const matchTitle = p.title.toLowerCase().includes(query);
      const matchBrand = p.brand.toLowerCase().includes(query);
      if (!matchTitle && !matchBrand) return false;
    }
    return true;
  });

  if (sort === "qty-asc") {
    filtered.sort((a, b) => a.quantity - b.quantity);
  } else if (sort === "qty-desc") {
    filtered.sort((a, b) => b.quantity - a.quantity);
  } else if (sort === "expiring") {
    filtered.sort((a, b) => (a.daysLeft ?? 9999) - (b.daysLeft ?? 9999));
  } else {
    // newest
    filtered.sort(
      (a, b) => new Date(b.expiresAt || 0).getTime() - new Date(a.expiresAt || 0).getTime()
    );
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return {
    sellerId,
    sellerStatus: seller.sellerStatus,
    counts: {
      all: allCount,
      drafts: draftsCount,
      empty: emptyCount,
      lowStock: lowStockCount,
      expired: expiredCount,
    },
    products: paginated,
    currentTab: tab,
    page,
    totalPages,
  };
}
