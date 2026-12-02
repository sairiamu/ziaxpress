/**
 * @source docs/SPECS/03_STORES.md (R-03)
 * @status PROPOSED
 */
export const RESERVED_SLUGS = [
  "admin",
  "api",
  "account",
  "store",
  "p",
  "category",
  "collection",
  "cart",
  "checkout",
  "login",
  "register",
  "search",
  "settings",
  "help",
  "about",
  "terms",
  "privacy",
  "support",
  "www",
  "static",
  "assets",
  "_next",
] as const;

export const RESERVED_SLUGS_SET = new Set<string>(RESERVED_SLUGS);
