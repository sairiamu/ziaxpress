import { redirect } from "@/i18n/navigation";
import { SUPPORTED_LOCALES, type Locale } from "@/config/app";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ensurePendingSellerProfile } from "@/server/auth/seller-intent";
import { grantRecoverySession } from "@/server/auth/recovery-session";
import { parseAuthEmailCallbackUrl } from "@/server/auth/callback-url";
import { getAuthErrorId, logAuthFailure } from "@/server/auth/diagnostics";

type RouteContext = { params: Promise<{ locale: string }> };

function invalidRecoveryHref(locale: Locale, errorId?: string) {
  const query = new URLSearchParams({ error: "invalid_or_expired" });
  if (errorId) query.set("errorId", errorId);
  return { href: `/reset-password?${query.toString()}`, locale };
}

function verifyHref(
  locale: Locale,
  next: string,
  intent: "customer" | "seller",
  error: "invalid_or_expired" | "seller_setup_failed",
  errorId?: string
) {
  const query = new URLSearchParams({ next, intent, error });
  if (errorId) query.set("errorId", errorId);
  return { href: `/verify-email?${query.toString()}`, locale };
}

export async function GET(request: Request, { params }: RouteContext): Promise<never> {
  const { locale: rawLocale } = await params;
  const locale = SUPPORTED_LOCALES.includes(rawLocale as Locale) ? (rawLocale as Locale) : "sw";
  const callback = parseAuthEmailCallbackUrl(request.url, locale);
  if (!callback) {
    const isRecovery = new URL(request.url).searchParams.get("type") === "recovery";
    if (isRecovery) return redirect(invalidRecoveryHref(locale));
    return redirect(verifyHref(locale, "/account", "customer", "invalid_or_expired"));
  }
  const { next, intent, tokenHash, type } = callback;

  if (type === "recovery") {
    if (!tokenHash || next !== "/reset-password") {
      return redirect(invalidRecoveryHref(locale));
    }

    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" });
    if (error) {
      const diagnostic = logAuthFailure("auth.confirm.recovery_verify_otp", error);
      return redirect(invalidRecoveryHref(locale, diagnostic.errorId));
    }

    const { data, error: userError } = await supabase.auth.getUser();
    if (userError || !data.user) {
      const diagnostic = userError
        ? logAuthFailure("auth.confirm.recovery_get_user", userError)
        : undefined;
      return redirect(invalidRecoveryHref(locale, diagnostic?.errorId));
    }

    await grantRecoverySession(data.user.id, locale);
    return redirect({ href: "/reset-password", locale });
  }

  if (!tokenHash || type !== "email") {
    return redirect(verifyHref(locale, next, intent, "invalid_or_expired"));
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
  if (error) {
    const diagnostic = logAuthFailure("auth.confirm.email_verify_otp", error);
    return redirect(verifyHref(locale, next, intent, "invalid_or_expired", diagnostic.errorId));
  }

  const { data, error: userError } = await supabase.auth.getUser();
  const user = data.user;
  if (userError || !user?.email_confirmed_at) {
    const diagnostic = userError
      ? logAuthFailure("auth.confirm.email_get_user", userError)
      : undefined;
    return redirect(verifyHref(locale, next, intent, "invalid_or_expired", diagnostic?.errorId));
  }

  const sellerDestination = next === "/account/store" || next.startsWith("/account/store/");
  if (intent === "seller" && sellerDestination) {
    try {
      await ensurePendingSellerProfile(user.id, user.email_confirmed_at);
    } catch (error) {
      const errorId =
        getAuthErrorId(error) ?? logAuthFailure("seller.setup.confirm_callback", error).errorId;
      return redirect(verifyHref(locale, next, intent, "seller_setup_failed", errorId));
    }
  }

  return redirect({ href: next, locale });
}
