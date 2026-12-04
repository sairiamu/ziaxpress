import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { Locale } from "@/config/app";
import { getSupabaseServiceRoleKey } from "@/lib/env/server";

const RECOVERY_COOKIE = "ziaxpress_password_recovery";
const RECOVERY_WINDOW_SECONDS = 30 * 60;

function signature(payload: string): Buffer {
  return createHmac("sha256", getSupabaseServiceRoleKey()).update(payload).digest();
}

function recoveryCookiePath(locale: Locale): string {
  return `/${locale}/reset-password`;
}

export function isValidRecoveryCookie(
  value: string | undefined,
  userId: string,
  nowSeconds = Math.floor(Date.now() / 1000)
): boolean {
  if (!value) return false;
  const [cookieUserId, expiresAtText, providedSignature, extra] = value.split(".");
  if (extra !== undefined || cookieUserId !== userId || !/^\d+$/.test(expiresAtText ?? "")) {
    return false;
  }

  const expiresAt = Number(expiresAtText);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= nowSeconds) return false;
  if (!providedSignature || !/^[\da-f]{64}$/i.test(providedSignature)) return false;

  const payload = `${cookieUserId}.${expiresAtText}`;
  const expected = signature(payload);
  const provided = Buffer.from(providedSignature, "hex");
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

export async function grantRecoverySession(userId: string, locale: Locale): Promise<void> {
  const expiresAt = Math.floor(Date.now() / 1000) + RECOVERY_WINDOW_SECONDS;
  const payload = `${userId}.${expiresAt}`;
  const value = `${payload}.${signature(payload).toString("hex")}`;
  const cookieStore = await cookies();
  cookieStore.set(RECOVERY_COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: recoveryCookiePath(locale),
    maxAge: RECOVERY_WINDOW_SECONDS,
  });
}

export async function clearRecoverySession(): Promise<void> {
  const cookieStore = await cookies();
  for (const locale of ["sw", "en"] as const) {
    cookieStore.set(RECOVERY_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: recoveryCookiePath(locale),
      maxAge: 0,
    });
  }
}

export async function hasRecoverySession(userId: string): Promise<boolean> {
  const cookieStore = await cookies();
  return isValidRecoveryCookie(cookieStore.get(RECOVERY_COOKIE)?.value, userId);
}
