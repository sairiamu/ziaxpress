import "server-only";
import { redirect } from "@/i18n/navigation";
import type { User } from "@supabase/supabase-js";
import { DEFAULT_LOCALE, type Locale } from "@/config/app";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { localeLoginDestination, safeRedirectPath } from "@/lib/auth/redirect";
import { getSafeAuthErrorDetails, logAuthFailure } from "@/server/auth/diagnostics";
import { ensurePendingSellerProfile } from "@/server/auth/seller-intent";

export type SellerGuardOutcome =
  { kind: "allowed"; user: User } | { kind: "rejected" | "suspended" | "error" };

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

export async function requireSeller(
  locale: Locale = DEFAULT_LOCALE,
  next?: string
): Promise<SellerGuardOutcome> {
  const user = await requireVerifiedEmail(locale, next);
  let data: { status: "none" | "pending" | "approved" | "rejected" | "suspended" } | null = null;
  let error: { code?: string; message?: string } | null = null;
  try {
    const supabase = await createSupabaseServerClient();
    const result = await supabase
      .from("seller_profiles")
      .select("status")
      .eq("user_id", user.id)
      .maybeSingle();
    data = result.data;
    error = result.error;
  } catch (caught) {
    error =
      typeof caught === "object" && caught !== null
        ? (caught as { code?: string; message?: string })
        : { message: "Seller profile query failed." };
  }

  const status = data?.status ?? null;
  const details = error ? getSafeAuthErrorDetails(error) : null;
  const outcome = error
    ? "error"
    : status === null || status === "none"
      ? "redirect_customer"
      : status === "rejected" || status === "suspended"
        ? "show_status"
        : "allow";
  console.warn("Seller guard decision", {
    step: "seller.guard.require_seller",
    userId: user.id,
    rowFound: error ? null : data !== null,
    status,
    decision: outcome,
    reason: error
      ? "profile_read_error"
      : status === null
        ? "profile_missing"
        : status === "none"
          ? "customer_status"
          : status === "rejected" || status === "suspended"
            ? `seller_${status}`
            : "seller_status_allowed",
    errorCode: details?.code ?? null,
    errorMessage: details?.message ?? null,
  });

  if (error) return { kind: "error" };
  // A verified user reaching seller tools is expressing seller intent. Repair
  // profiles missed by an interrupted signup callback, using only their own
  // authenticated identity and the server-only provisioning path.
  if (status === null) {
    try {
      await ensurePendingSellerProfile(user.id, user.email_confirmed_at);
    } catch {
      return { kind: "error" };
    }
    return { kind: "allowed", user };
  }
  if (status === "none") redirectToAccount(locale);
  if (status === "rejected" || status === "suspended") return { kind: status };
  return { kind: "allowed", user };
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
