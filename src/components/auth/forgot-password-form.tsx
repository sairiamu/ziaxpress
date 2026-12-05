"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { initialAuthActionState } from "@/modules/auth/action-state";
import { AuthErrorReference } from "@/components/auth/auth-error-reference";
import { requestPasswordResetAction } from "@/server/auth/actions";

export function ForgotPasswordForm({ locale }: { locale: "sw" | "en" }) {
  const [state, formAction, pending] = useActionState(
    requestPasswordResetAction,
    initialAuthActionState
  );
  const t = useTranslations("auth.forgotPassword");
  const errors = useTranslations("auth.errors");
  const emailError = state.fieldErrors?.email;

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="forgotPasswordEmail">{t("emailLabel")}</Label>
        <Input
          id="forgotPasswordEmail"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={254}
          required
          placeholder={t("emailPlaceholder")}
          error={Boolean(emailError)}
          aria-describedby={emailError ? "forgotPasswordEmail-error" : undefined}
        />
        <p
          id="forgotPasswordEmail-error"
          className="text-status-danger-fg text-sm"
          role="alert"
          hidden={!emailError}
        >
          {errors(emailError ?? "emailRequired")}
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
        {errors(state.message ?? "forgotPasswordSent")}
      </p>
      <AuthErrorReference errorId={state.errorId} />

      <Button type="submit" loading={pending} className="w-full">
        <span hidden={!pending}>{t("sending")}</span>
        <span hidden={pending}>{t("submit")}</span>
      </Button>
      <Link
        href="/login"
        className="text-link focus-visible:ring-focus-ring block rounded-sm text-center text-sm font-semibold underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none"
      >
        {t("backToLogin")}
      </Link>
    </form>
  );
}
