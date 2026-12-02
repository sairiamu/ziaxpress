export const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "account",
  "store",
  "stores",
  "p",
  "product",
  "products",
  "category",
  "categories",
  "collection",
  "collections",
  "cart",
  "checkout",
  "login",
  "logout",
  "signup",
  "auth",
  "seller",
  "sellers",
  "dashboard",
  "settings",
]);

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
}

export function isValidSlug(slug: string): boolean {
  if (!slug || typeof slug !== "string") return false;
  if (slug.length < 3 || slug.length > 40) return false;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return false;
  if (RESERVED_SLUGS.has(slug)) return false;
  return true;
}
