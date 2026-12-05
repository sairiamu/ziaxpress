import "server-only";
import { redirect } from "@/i18n/navigation";
import type { User } from "@supabase/supabase-js";
import { DEFAULT_LOCALE, type Locale } from "@/config/app";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { localeLoginDestination, safeRedirectPath } from "@/lib/auth/redirect";
import { logAuthFailure } from "@/server/auth/diagnostics";

function redirectToLogin(locale: Locale, next?: string): never {
  return redirect(localeLoginDestination(locale, next));
}

function redirectToVerifyEmail(locale: Locale, email: string | undefined, next?: string): never {
  const params = new URLSearchParams({ next: safeRedirectPath(next, locale) });
  if (email) params.set("email", email);
  return redirect({ href: `/verify-email?${params.toString()}`, locale });
}

function redirectToAccount(locale: Locale): never {
  return redirect({ href: "/account", locale });
}

export async function getCurrentUser(): Promise<User | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error) logAuthFailure("auth.session.get_claims", error);
  if (error || !data?.claims?.sub) return null;

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) logAuthFailure("auth.session.get_user", userError);
  if (userError || !userData.user || userData.user.id !== data.claims.sub) return null;
  return userData.user;
}

export async function requireUser(locale: Locale, next?: string): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirectToLogin(locale, next);
  return user;
}

export async function requireVerifiedEmail(
  locale: Locale = DEFAULT_LOCALE,
  next?: string
): Promise<User> {
  const user = await requireUser(locale, next);
  if (!user.email_confirmed_at) redirectToVerifyEmail(locale, user.email, next);
  return user;
}

export async function requireSeller(locale: Locale = DEFAULT_LOCALE, next?: string): Promise<User> {
  const user = await requireVerifiedEmail(locale, next);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("seller_profiles")
    .select("status")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) logAuthFailure("seller.guard.read_profile", error);
  if (error || !data || data.status === "none") redirectToAccount(locale);
  return user;
}

export async function requireAdmin(locale: Locale, next?: string): Promise<User> {
  const user = await requireUser(locale, next);
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("platform_admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) logAuthFailure("admin.guard.read_membership", error);
  if (error || !data) redirectToLogin(locale, next);
  return user;
}
