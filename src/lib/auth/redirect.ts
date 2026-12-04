import type { Locale } from "@/config/app";

const ENCODED_PATH_SEPARATOR_OR_COLON = /%(?:2f|5c|3a)/i;

export function safeRedirectPath(next: unknown, locale: Locale): string {
  if (locale !== "sw" && locale !== "en") return "/account";
  if (
    typeof next !== "string" ||
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.includes("\\")
  )
    return "/account";
  if (ENCODED_PATH_SEPARATOR_OR_COLON.test(next)) return "/account";

  let decoded = next;
  try {
    for (let i = 0; i < 3; i += 1) {
      const nextDecoded = decodeURIComponent(decoded);
      if (nextDecoded === decoded) break;
      decoded = nextDecoded;
    }
  } catch {
    return "/account";
  }

  if (decoded.startsWith("//") || decoded.includes("\\") || /^[a-z][a-z\d+.-]*:/i.test(decoded)) {
    return "/account";
  }

  const path = decoded.split(/[?#]/, 1)[0] ?? "";
  if (
    path === "/" ||
    path === "/account" ||
    path.startsWith("/account/") ||
    path === "/account/store" ||
    path.startsWith("/account/store/")
  ) {
    return next;
  }
  return "/account";
}

export function localeLoginDestination(
  locale: Locale,
  next: string | null | undefined
): { href: string; locale: Locale } {
  const safeNext = safeRedirectPath(next, locale);
  return { href: `/account/login?next=${encodeURIComponent(safeNext)}`, locale };
}
