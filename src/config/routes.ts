/**
 * @source docs/ARCHITECTURE/01_ARCHITECTURE.md
 * @status AGREED
 */
export const ACCOUNT_PREFIX = "/account" as const;
export const ADMIN_PREFIX = "/admin" as const;

export const routes = {
  home: () => "/",
  product: (slug: string) => `/p/${slug}`,
  store: (slug: string) => `/store/${slug}`,
  category: (slug: string) => `/category/${slug}`,
  collection: (slug: string) => `/collection/${slug}`,
  about: () => "/about",
  help: () => "/help",
  terms: () => "/terms",
  privacy: () => "/privacy",
  cart: () => "/cart",
  login: () => "/login",
  register: () => "/register",
  registerSeller: () => "/register?as=seller",
  verifyEmail: () => "/verify-email",
  forgotPassword: () => "/forgot-password",
  search: (query?: string) => (query ? `/search?q=${encodeURIComponent(query)}` : "/search"),
  seller: {
    dashboard: () => `${ACCOUNT_PREFIX}/store/dashboard`,
    products: () => `${ACCOUNT_PREFIX}/store/products`,
    productsNew: () => `${ACCOUNT_PREFIX}/store/products/new`,
    orders: () => `${ACCOUNT_PREFIX}/store/orders`,
    shipping: () => `${ACCOUNT_PREFIX}/store/shipping`,
    payments: () => `${ACCOUNT_PREFIX}/store/payments`,
    settings: () => `${ACCOUNT_PREFIX}/store/settings`,
  },
} as const;
