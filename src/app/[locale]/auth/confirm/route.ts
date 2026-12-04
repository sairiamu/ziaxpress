import { redirect } from "@/i18n/navigation";
import { SUPPORTED_LOCALES, type Locale } from "@/config/app";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ensurePendingSellerProfile } from "@/server/auth/seller-intent";

type RouteContext = { params: Promise<{ locale: string }> };

function verifyHref(
  locale: Locale,
  next: string,
  intent: "customer" | "seller",
  error: "invalid_or_expired" | "seller_setup_failed"
) {
  const query = new URLSearchParams({ next, intent, error });
  return { href: `/verify-email?${query.toString()}`, locale };
}

export async function GET(request: Request, { params }: RouteContext): Promise<never> {
  const { locale: rawLocale } = await params;
  const locale = SUPPORTED_LOCALES.includes(rawLocale as Locale) ? (rawLocale as Locale) : "sw";
  const url = new URL(request.url);
  const next = safeRedirectPath(url.searchParams.get("next"), locale);
  const intent = url.searchParams.get("intent") === "seller" ? "seller" : "customer";
  const tokenHash = url.searchParams.get("token_hash");
  const emailOtpType = url.searchParams.get("type");
  const otpType = emailOtpType === "email" || emailOtpType === "signup" ? emailOtpType : null;

  if (!tokenHash || !otpType) {
    return redirect(verifyHref(locale, next, intent, "invalid_or_expired"));
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: otpType });
  if (error) return redirect(verifyHref(locale, next, intent, "invalid_or_expired"));

  const { data, error: userError } = await supabase.auth.getUser();
  const user = data.user;
  if (userError || !user?.email_confirmed_at) {
    return redirect(verifyHref(locale, next, intent, "invalid_or_expired"));
  }

  const sellerDestination = next === "/account/store" || next.startsWith("/account/store/");
  if (intent === "seller" && sellerDestination) {
    try {
      await ensurePendingSellerProfile(user.id, user.email_confirmed_at);
    } catch {
      return redirect(verifyHref(locale, next, intent, "seller_setup_failed"));
    }
  }

  return redirect({ href: next, locale });
}
