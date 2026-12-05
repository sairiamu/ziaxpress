"use server";

import { redirect } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import type { Locale } from "@/config/app";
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
import { buildAuthEmailRedirectTo } from "@/server/auth/callback-url";
import { getAuthErrorId, logAuthFailure } from "@/server/auth/diagnostics";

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
      emailRedirectTo: buildAuthEmailRedirectTo(locale, next, intent),
    },
  });

  if (error && error.code !== "user_already_exists" && error.code !== "email_exists") {
    const diagnostic = logAuthFailure("auth.register.sign_up", error);
    return { status: "error", message: "registrationUnavailable", errorId: diagnostic.errorId };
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
  if (error) {
    const diagnostic = logAuthFailure("auth.login.password", error);
    return { status: "error", message: "loginInvalid", errorId: diagnostic.errorId };
  }
  if (!data.user) return { status: "error", message: "loginInvalid" };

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
    options: { emailRedirectTo: buildAuthEmailRedirectTo(locale, next, intent) },
  });

  if (error) {
    const diagnostic = logAuthFailure("auth.email.resend_confirmation", error);
    return { status: "error", message: "resendUnavailable", errorId: diagnostic.errorId };
  }
  return { status: "sent", message: "resendSent" };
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

  let errorId: string | undefined;
  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: buildAuthEmailRedirectTo(parsed.data.locale, "/reset-password", "customer"),
    });
    if (error) errorId = logAuthFailure("auth.password.request_reset", error).errorId;
  } catch (error) {
    // Keep the response identical for unknown addresses and transient auth failures.
    errorId = logAuthFailure("auth.password.request_reset", error).errorId;
  }

  return {
    status: "sent",
    message: "forgotPasswordSent",
    ...(errorId ? { errorId } : {}),
  };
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
  if (error) {
    const diagnostic = logAuthFailure("auth.password.update_after_recovery", error);
    return { status: "error", message: "passwordResetFailed", errorId: diagnostic.errorId };
  }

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
  if (reauthError) {
    const diagnostic = logAuthFailure("auth.password.reauthenticate", reauthError);
    return { status: "error", message: "passwordChangeFailed", errorId: diagnostic.errorId };
  }

  const { error: updateError } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (updateError) {
    const diagnostic = logAuthFailure("auth.password.update", updateError);
    return { status: "error", message: "passwordChangeFailed", errorId: diagnostic.errorId };
  }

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
  } catch (error) {
    const errorId = getAuthErrorId(error) ?? logAuthFailure("seller.setup.retry", error).errorId;
    return { status: "error", message: "sellerSetupRetryFailed", errorId };
  }

  return redirect({ href: "/account/store", locale: localeValue });
}

export async function logoutAction(formData: FormData): Promise<void> {
  const localeValue = formData.get("locale");
  const locale: Locale = localeValue === "en" || localeValue === "sw" ? localeValue : "sw";
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) {
    const diagnostic = logAuthFailure("auth.logout", error);
    throw new Error(`Unable to log out. Reference: ${diagnostic.errorId}`);
  }

  return redirect({ href: "/", locale });
}
