"use server";

import { redirect } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import type { Locale } from "@/config/app";
import { serverEnv } from "@/lib/env/server";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AuthActionState } from "@/modules/auth/action-state";
import {
  getFormDataRecord,
  authErrorKeys,
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendSchema,
  resetPasswordSchema,
  type AuthErrorKey,
} from "@/modules/auth/schemas";
import { getCurrentUser } from "@/server/auth/guards";
import { ensurePendingSellerProfile } from "@/server/auth/seller-intent";
import { clearRecoverySession, hasRecoverySession } from "@/server/auth/recovery-session";

function fieldErrorsFromZod(error: {
  issues: Array<{ path: PropertyKey[]; message: string }>;
}): AuthActionState["fieldErrors"] | null {
  const errors: NonNullable<AuthActionState["fieldErrors"]> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (
      typeof field !== "string" ||
      !["fullName", "email", "password", "confirmPassword", "currentPassword", "terms"].includes(
        field
      ) ||
      !authErrorKeys.includes(issue.message as AuthErrorKey)
    )
      return null;
    errors[field as keyof typeof errors] = issue.message as AuthErrorKey;
  }
  return errors;
}

function confirmationUrl(locale: Locale, next: string, intent: "customer" | "seller"): string {
  const url = new URL(`/${locale}/auth/confirm`, serverEnv.NEXT_PUBLIC_APP_URL);
  url.searchParams.set("next", safeRedirectPath(next, locale));
  url.searchParams.set("intent", intent);
  return url.toString();
}

function recoveryUrl(locale: Locale): string {
  const url = new URL(`/${locale}/auth/confirm`, serverEnv.NEXT_PUBLIC_APP_URL);
  url.searchParams.set("type", "recovery");
  url.searchParams.set("next", `/${locale}/reset-password`);
  return url.toString();
}

function verifyEmailHref(
  email: string,
  locale: Locale,
  next: string,
  intent: "customer" | "seller"
) {
  const params = new URLSearchParams({
    email,
    next: safeRedirectPath(next, locale),
    intent,
  });
  return { href: `/verify-email?${params.toString()}`, locale };
}

export async function registerAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse(getFormDataRecord(formData));
  if (!parsed.success) {
    const fieldErrors = fieldErrorsFromZod(parsed.error);
    return fieldErrors
      ? { status: "error", fieldErrors }
      : { status: "error", message: "registrationUnavailable" };
  }

  const { email, fullName, intent, locale } = parsed.data;
  const next = safeRedirectPath(
    intent === "seller" ? routes.seller.dashboard() : "/account",
    locale
  );
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signUp({
    email,
    password: parsed.data.password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: confirmationUrl(locale, next, intent),
    },
  });

  if (error && error.code !== "user_already_exists" && error.code !== "email_exists") {
    return { status: "error", message: "registrationUnavailable" };
  }

  return redirect(verifyEmailHref(email, locale, next, intent));
}

export async function loginAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse(getFormDataRecord(formData));
  if (!parsed.success) {
    const fieldErrors = fieldErrorsFromZod(parsed.error);
    return fieldErrors
      ? { status: "error", fieldErrors }
      : { status: "error", message: "loginInvalid" };
  }

  const { email, password, locale } = parsed.data;
  const next = safeRedirectPath(parsed.data.next, locale);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error?.code === "email_not_confirmed" || (!error && !data.user?.email_confirmed_at)) {
    return redirect(verifyEmailHref(email, locale, next, "customer"));
  }
  if (error || !data.user) return { status: "error", message: "loginInvalid" };

  return redirect({ href: next, locale });
}

export async function resendConfirmationAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = resendSchema.safeParse(getFormDataRecord(formData));
  if (!parsed.success) {
    const fieldErrors = fieldErrorsFromZod(parsed.error);
    return fieldErrors
      ? { status: "error", fieldErrors }
      : { status: "error", message: "resendUnavailable" };
  }

  const { email, intent, locale } = parsed.data;
  const next = safeRedirectPath(parsed.data.next, locale);
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: confirmationUrl(locale, next, intent) },
  });

  return error
    ? { status: "error", message: "resendUnavailable" }
    : { status: "sent", message: "resendSent" };
}

export async function requestPasswordResetAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = forgotPasswordSchema.safeParse(getFormDataRecord(formData));
  if (!parsed.success) {
    const fieldErrors = fieldErrorsFromZod(parsed.error);
    return fieldErrors
      ? { status: "error", fieldErrors }
      : { status: "sent", message: "forgotPasswordSent" };
  }

  try {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: recoveryUrl(parsed.data.locale),
    });
  } catch {
    // Keep the response identical for unknown addresses and transient auth failures.
  }

  return { status: "sent", message: "forgotPasswordSent" };
}

export async function resetPasswordAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = resetPasswordSchema.safeParse(getFormDataRecord(formData));
  if (!parsed.success) {
    const fieldErrors = fieldErrorsFromZod(parsed.error);
    return fieldErrors
      ? { status: "error", fieldErrors }
      : { status: "error", message: "passwordResetFailed" };
  }

  const user = await getCurrentUser();
  if (!user || !(await hasRecoverySession(user.id))) {
    return { status: "error", message: "passwordResetInvalid" };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { status: "error", message: "passwordResetFailed" };

  await clearRecoverySession();
  return redirect({ href: "/account", locale: parsed.data.locale });
}

export async function changePasswordAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = changePasswordSchema.safeParse(getFormDataRecord(formData));
  if (!parsed.success) {
    const fieldErrors = fieldErrorsFromZod(parsed.error);
    return fieldErrors
      ? { status: "error", fieldErrors }
      : { status: "error", message: "passwordChangeFailed" };
  }

  const user = await getCurrentUser();
  if (!user?.email) return { status: "error", message: "passwordChangeFailed" };

  const supabase = await createSupabaseServerClient();
  const { error: reauthError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: parsed.data.currentPassword,
  });
  if (reauthError) return { status: "error", message: "passwordChangeFailed" };

  const { error: updateError } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (updateError) return { status: "error", message: "passwordChangeFailed" };

  return { status: "sent", message: "passwordChanged" };
}

export async function retrySellerSetupAction(
  _previousState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const localeValue = formData.get("locale");
  if (localeValue !== "sw" && localeValue !== "en") {
    return { status: "error", message: "sellerSetupRetryFailed" };
  }

  const user = await getCurrentUser();
  if (!user?.email_confirmed_at) {
    return { status: "error", message: "sellerSetupRetryFailed" };
  }

  try {
    await ensurePendingSellerProfile(user.id, user.email_confirmed_at);
  } catch {
    return { status: "error", message: "sellerSetupRetryFailed" };
  }

  return redirect({ href: "/account/store", locale: localeValue });
}

export async function logoutAction(formData: FormData): Promise<void> {
  const localeValue = formData.get("locale");
  const locale: Locale = localeValue === "en" || localeValue === "sw" ? localeValue : "sw";
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) throw new Error("Unable to log out.");

  return redirect({ href: "/", locale });
}
