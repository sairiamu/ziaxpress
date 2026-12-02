import { RESERVED_SLUGS_SET } from "@/config/reserved-slugs";
import { LIMITS } from "@/config/limits";

export function slugify(text: unknown): string {
  if (!text || typeof text !== "string") return "";
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
}

export function isValidSlug(slug: unknown): boolean {
  if (!slug || typeof slug !== "string") return false;
  if (slug.length < LIMITS.slugMinLength || slug.length > LIMITS.slugMaxLength) return false;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return false;
  if (RESERVED_SLUGS_SET.has(slug)) return false;
  return true;
}
