"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { initialAuthActionState } from "@/modules/auth/action-state";
import { AuthErrorReference } from "@/components/auth/auth-error-reference";
import { changePasswordAction } from "@/server/auth/actions";

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(changePasswordAction, initialAuthActionState);
  const t = useTranslations("sellerSettings.changePassword");
  const errors = useTranslations("auth.errors");
  const currentError = state.fieldErrors?.currentPassword;
  const passwordError = state.fieldErrors?.password;

  return (
    <form action={formAction} className="mt-4 space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="currentPassword">{t("currentPasswordLabel")}</Label>
        <Input
          id="currentPassword"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          maxLength={72}
          required
          error={Boolean(currentError)}
          aria-describedby={currentError ? "currentPassword-error" : undefined}
        />
        <p
          id="currentPassword-error"
          className="text-status-danger-fg text-sm"
          role="alert"
          hidden={!currentError}
        >
          {errors(currentError ?? "currentPasswordRequired")}
        </p>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="changePassword">{t("newPasswordLabel")}</Label>
        <Input
          id="changePassword"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          required
          error={Boolean(passwordError)}
          aria-describedby={passwordError ? "changePassword-error" : undefined}
        />
        <p
          id="changePassword-error"
          className="text-status-danger-fg text-sm"
          role="alert"
          hidden={!passwordError}
        >
          {errors(passwordError ?? "passwordRequired")}
        </p>
      </div>
      <p
        className={
          state.status === "error"
            ? "text-status-danger-fg text-sm"
            : "text-status-success-fg text-sm"
        }
        role="status"
        aria-live="polite"
        hidden={!state.message}
      >
        {errors(state.message ?? "passwordChangeFailed")}
      </p>
      <AuthErrorReference errorId={state.errorId} />
      <Button type="submit" loading={pending}>
        <span hidden={!pending}>{t("saving")}</span>
        <span hidden={pending}>{t("submit")}</span>
      </Button>
    </form>
  );
}
