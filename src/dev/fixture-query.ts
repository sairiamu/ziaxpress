import { FIXTURE_PRODUCTS, FIXTURE_STORES } from "./fixtures";
import { SearchParamsState } from "@/modules/catalogue/search-params";
import { ProductCardVM, StoreVM, SearchResultsVM } from "@/modules/catalogue/view-models";

export function queryFixtureProducts(params: SearchParamsState): SearchResultsVM {
  const q = params.q?.toLowerCase();
  const place = params.place?.toLowerCase();
  const category = params.category?.toLowerCase();
  const brand = params.brand?.toLowerCase();
  const min = params.min;
  const max = params.max;
  const condition = params.condition;
  const instock = params.instock;

  // 1. Filter products
  const filtered = FIXTURE_PRODUCTS.filter((p) => {
    // D-045: Expired listings never shown publicly
    if (p.isExpired) return false;

    // Search query q (matches title or storeName)
    if (q) {
      const matchTitle = p.title.toLowerCase().includes(q);
      const matchStore = p.storeName.toLowerCase().includes(q);
      if (!matchTitle && !matchStore) return false;
    }

    // Place
    if (place && !p.place.toLowerCase().includes(place)) {
      return false;
    }

    // Category
    if (category && p.categorySlug.toLowerCase() !== category) {
      return false;
    }

    // Brand
    if (brand && p.brand.toLowerCase() !== brand) {
      return false;
    }

    // Price range min / max
    if (min !== undefined && p.price < min) return false;
    if (max !== undefined && p.price > max) return false;

    // Condition
    if (condition && p.condition !== condition) {
      return false;
    }

    // In stock only
    if (instock && p.stock <= 0) {
      return false;
    }

    return true;
  });

  // 2. Sort products
  filtered.sort((a, b) => {
    if (params.sort === "price_asc") {
      return a.price - b.price;
    }
    if (params.sort === "price_desc") {
      return b.price - a.price;
    }
    // newest
    return b.createdAt - a.createdAt;
  });

  // 3. Pagination
  const pageSize = 8;
  const totalCount = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const currentPage = Math.min(Math.max(1, params.page), totalPages);

  const paginatedProducts = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const productCardVMs: ProductCardVM[] = paginatedProducts.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    price: p.price,
    isPriceFrom: p.isPriceFrom,
    storeName: p.storeName,
    action: p.stock <= 0 ? "soldOut" : p.action,
    actionLabel: p.stock <= 0 ? "Sold out" : undefined,
  }));

  // 4. Shops filtering
  let filteredShops = FIXTURE_STORES;
  if (place) {
    filteredShops = filteredShops.filter((s) => s.location.toLowerCase().includes(place));
  }
  if (q) {
    filteredShops = filteredShops.filter(
      (s) => s.name.toLowerCase().includes(q) || s.location.toLowerCase().includes(q)
    );
  }

  const storeVMs: StoreVM[] = filteredShops.map((s) => ({
    id: s.id,
    slug: s.slug,
    name: s.name,
    location: s.location,
    productCount: s.productCount,
    paymentTypes: ["mobile_money", "bank_transfer"],
    delivery: {
      regionNames: ["Dar es Salaam", "Arusha", "Iringa"],
      pickup: true,
    },
  }));

  return {
    query: params.q,
    tab: params.tab,
    products: productCardVMs,
    shops: storeVMs,
    totalCount,
    page: currentPage,
    totalPages,
  };
}

export function getFixtureSuggestions(q: string) {
  if (!q || q.trim().length < 2) {
    return { shops: [], products: [] };
  }
  const query = q.trim().toLowerCase();
  const matchedShops = FIXTURE_STORES.filter(
    (s) => s.name.toLowerCase().includes(query) || s.location.toLowerCase().includes(query)
  ).slice(0, 3);

  const matchedProducts = FIXTURE_PRODUCTS.filter(
    (p) =>
      !p.isExpired &&
      (p.title.toLowerCase().includes(query) ||
        p.storeName.toLowerCase().includes(query) ||
        p.brand.toLowerCase().includes(query))
  ).slice(0, 3);

  return { shops: matchedShops, products: matchedProducts };
}
