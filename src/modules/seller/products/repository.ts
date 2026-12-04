import "server-only";
import { sellerStore, getCurrentSeller } from "@/dev/fixtures/seller/store";
import { ProductsViewModel, ProductRowViewModel } from "./view-models";
import { isProductPublic } from "./visibility";

export async function getProductsData(
  sellerId: string = getCurrentSeller(),
  params: {
    tab?: string;
    q?: string;
    sort?: string;
    page?: string | number;
  } = {},
  now: Date = new Date()
): Promise<ProductsViewModel> {
  const seller = sellerStore.getSeller(sellerId);
  const rawProducts = sellerStore.getProducts(sellerId);

  const tab = params.tab || "all";
  const q = (params.q || "").toLowerCase();
  const sort = params.sort || "newest";
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = 10;
  const nowTime = now.getTime();
  const day = 86400000;

  // Map products to view models
  const mapped: ProductRowViewModel[] = rawProducts.map((p) => {
    let expiresAtTime: number | null = null;
    let daysLeft: number | null = null;
    let isExpired = false;
    let isExpiringSoon = false;

    if (p.expiresAt) {
      expiresAtTime = new Date(p.expiresAt).getTime();
      const diff = expiresAtTime - nowTime;
      daysLeft = Math.ceil(diff / day);
      isExpired = diff <= 0;
      isExpiringSoon = !isExpired && daysLeft <= 7;
    }

    const effectiveStatus = isExpired && p.status === "published" ? "expired" : p.status;
    const isPublic = isProductPublic(p.status, p.expiresAt, nowTime);

    return {
      id: p.id,
      title: p.title,
      brand: p.brand,
      thumbnail: p.thumbnail,
      price: p.price,
      quantity: p.quantity,
      slug: p.slug,
      status: effectiveStatus,
      expiresAt: p.expiresAt,
      daysLeft,
      isExpired,
      isExpiringSoon,
      isPublic,
    };
  });

  // Calculate counts for tabs
  const allCount = mapped.length;
  const draftsCount = mapped.filter((p) => p.status === "draft").length;
  const emptyCount = mapped.filter((p) => p.quantity === 0).length;
  const expiredCount = mapped.filter((p) => p.isExpired || p.status === "expired").length;

  // Filter by tab
  let filtered = mapped;
  if (tab === "drafts") {
    filtered = mapped.filter((p) => p.status === "draft");
  } else if (tab === "empty") {
    filtered = mapped.filter((p) => p.quantity === 0);
  } else if (tab === "expired") {
    filtered = mapped.filter((p) => p.isExpired || p.status === "expired");
  }

  // Filter by search query q
  if (q) {
    filtered = filtered.filter(
      (p) => p.title.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)
    );
  }

  // Sort
  filtered.sort((a, b) => {
    if (sort === "qty-asc") return a.quantity - b.quantity;
    if (sort === "qty-desc") return b.quantity - a.quantity;
    if (sort === "expiring") {
      if (a.daysLeft === null) return 1;
      if (b.daysLeft === null) return -1;
      return a.daysLeft - b.daysLeft;
    }
    // Default newest
    return b.id.localeCompare(a.id);
  });

  // Pagination
  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return {
    sellerId: seller.id,
    sellerStatus: seller.sellerStatus,
    counts: {
      all: allCount,
      drafts: draftsCount,
      empty: emptyCount,
      expired: expiredCount,
    },
    products: paginated,
    currentTab: tab,
    page,
    totalPages,
  };
}
