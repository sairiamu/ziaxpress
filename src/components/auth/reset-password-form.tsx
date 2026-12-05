"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { initialAuthActionState } from "@/modules/auth/action-state";
import { AuthErrorReference } from "@/components/auth/auth-error-reference";
import { resetPasswordAction } from "@/server/auth/actions";

export function ResetPasswordForm({ locale }: { locale: "sw" | "en" }) {
  const [state, formAction, pending] = useActionState(resetPasswordAction, initialAuthActionState);
  const t = useTranslations("auth.resetPassword");
  const errors = useTranslations("auth.errors");
  const passwordError = state.fieldErrors?.password;
  const confirmError = state.fieldErrors?.confirmPassword;

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="resetPassword">{t("passwordLabel")}</Label>
        <Input
          id="resetPassword"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          required
          error={Boolean(passwordError)}
          aria-describedby={passwordError ? "resetPassword-error" : undefined}
        />
        <p
          id="resetPassword-error"
          className="text-status-danger-fg text-sm"
          role="alert"
          hidden={!passwordError}
        >
          {errors(passwordError ?? "passwordRequired")}
        </p>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="confirmResetPassword">{t("confirmPasswordLabel")}</Label>
        <Input
          id="confirmResetPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          maxLength={72}
          required
          error={Boolean(confirmError)}
          aria-describedby={confirmError ? "confirmResetPassword-error" : undefined}
        />
        <p
          id="confirmResetPassword-error"
          className="text-status-danger-fg text-sm"
          role="alert"
          hidden={!confirmError}
        >
          {errors(confirmError ?? "passwordConfirmRequired")}
        </p>
      </div>
      <p
        className="text-status-danger-fg text-sm"
        role="alert"
        aria-live="polite"
        hidden={!state.message}
      >
        {errors(state.message ?? "passwordResetFailed")}
      </p>
      <AuthErrorReference errorId={state.errorId} />
      <Button type="submit" loading={pending} className="w-full">
        <span hidden={!pending}>{t("saving")}</span>
        <span hidden={pending}>{t("submit")}</span>
      </Button>
    </form>
  );
}
