import type { Locale } from "@/config/app";

const ENCODED_PATH_SEPARATOR_OR_COLON = /%(?:2f|5c|3a)/i;
const CONTROL_CHARACTERS = /[\u0000-\u001f\u007f-\u009f]/;
const REDIRECT_ORIGIN = "https://redirect-validation.invalid";

function containsDotSegment(path: string): boolean {
  return path.split(/[\\/]/).some((segment) => segment === "." || segment === "..");
}

export function safeRedirectPath(next: unknown, locale: Locale): string {
  if (locale !== "sw" && locale !== "en") return "/account";
  if (
    typeof next !== "string" ||
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.includes("\\")
  )
    return "/account";
  if (CONTROL_CHARACTERS.test(next) || ENCODED_PATH_SEPARATOR_OR_COLON.test(next)) {
    return "/account";
  }

  const rawPath = next.split(/[?#]/, 1)[0] ?? "";
  if (containsDotSegment(rawPath)) return "/account";

  let decoded = next;
  try {
    for (let i = 0; i < 8; i += 1) {
      const nextDecoded = decodeURIComponent(decoded);
      if (nextDecoded === decoded) break;
      decoded = nextDecoded;
      if (i === 7) return "/account";
    }
  } catch {
    return "/account";
  }

  const decodedPath = decoded.split(/[?#]/, 1)[0] ?? "";
  if (
    CONTROL_CHARACTERS.test(decoded) ||
    decoded.startsWith("//") ||
    decoded.includes("\\") ||
    decodedPath.includes("//") ||
    containsDotSegment(decodedPath) ||
    ENCODED_PATH_SEPARATOR_OR_COLON.test(decoded) ||
    /^[a-z][a-z\d+.-]*:/i.test(decoded)
  ) {
    return "/account";
  }

  try {
    const normalizedPath = new URL(rawPath, REDIRECT_ORIGIN).pathname;
    if (normalizedPath !== rawPath) return "/account";
  } catch {
    return "/account";
  }

  const path = decodedPath;
  if (
    path === "/" ||
    path === "/reset-password" ||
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
  return { href: `/login?next=${encodeURIComponent(safeNext)}`, locale };
}
