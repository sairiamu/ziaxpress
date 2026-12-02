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
} as const;
