import "server-only";
import type { Locale } from "@/config/app";
import { serverEnv } from "@/lib/env/server";
import { safeRedirectPath } from "@/lib/auth/redirect";

export type AuthEmailCallbackType = "email" | "recovery";
export type AuthEmailIntent = "customer" | "seller";

export type ParsedAuthEmailCallback = {
  locale: Locale;
  next: string;
  intent: AuthEmailIntent;
  tokenHash: string | null;
  type: AuthEmailCallbackType | null;
};

export function buildAuthEmailRedirectTo(
  locale: Locale,
  next: unknown,
  intent: AuthEmailIntent
): string {
  const siteUrl = new URL(serverEnv.NEXT_PUBLIC_APP_URL);
  if (
    (siteUrl.protocol !== "https:" && siteUrl.protocol !== "http:") ||
    siteUrl.username ||
    siteUrl.password ||
    siteUrl.search ||
    siteUrl.hash
  ) {
    throw new Error("NEXT_PUBLIC_APP_URL must be an HTTP(S) site origin");
  }

  const callbackUrl = new URL(`/${locale}/auth/confirm`, siteUrl);
  callbackUrl.searchParams.set("next", safeRedirectPath(next, locale));
  callbackUrl.searchParams.set("intent", intent);
  return callbackUrl.toString();
}

export function parseAuthEmailCallbackUrl(
  requestUrl: string,
  locale: Locale
): ParsedAuthEmailCallback | null {
  let url: URL;
  try {
    url = new URL(requestUrl);
  } catch {
    return null;
  }

  if (url.pathname !== `/${locale}/auth/confirm`) return null;

  const rawType = url.searchParams.get("type");
  const type: AuthEmailCallbackType | null =
    rawType === "email" || rawType === "recovery" ? rawType : null;

  return {
    locale,
    next: safeRedirectPath(url.searchParams.get("next"), locale),
    intent: url.searchParams.get("intent") === "seller" ? "seller" : "customer",
    tokenHash: url.searchParams.get("token_hash"),
    type,
  };
}
