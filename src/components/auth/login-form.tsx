"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { routes } from "@/config/routes";
import { initialAuthActionState } from "@/modules/auth/action-state";
import { AuthErrorReference } from "@/components/auth/auth-error-reference";
import { loginFields, type AuthErrorKey, type LoginField } from "@/modules/auth/schemas";
import { loginAction } from "@/server/auth/actions";

export function LoginForm({ locale, next }: { locale: "sw" | "en"; next: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initialAuthActionState);
  const [visiblePassword, setVisiblePassword] = useState(false);
  const [hintErrors, setHintErrors] = useState<Partial<Record<LoginField, AuthErrorKey>>>({});
  const t = useTranslations("auth.login");
  const errors = useTranslations("auth.errors");

  function validateField(field: LoginField, value: string) {
    const result = loginFields[field].safeParse(value);
    setHintErrors((current) => ({
      ...current,
      [field]: result.success ? undefined : (result.error.issues[0]?.message as AuthErrorKey),
    }));
  }

  function fieldError(field: LoginField): string | null {
    const errorKey = state.fieldErrors?.[field] ?? hintErrors[field];
    return errorKey ? errors(errorKey) : null;
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="next" value={next} />

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="loginEmail">{t("emailLabel")}</Label>
        <Input
          id="loginEmail"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={254}
          required
          placeholder={t("emailPlaceholder")}
          error={Boolean(fieldError("email"))}
          aria-describedby={fieldError("email") ? "loginEmail-error" : undefined}
          onBlur={(event) => validateField("email", event.currentTarget.value)}
          onChange={(event) => validateField("email", event.currentTarget.value)}
        />
        <p
          id="loginEmail-error"
          className="text-status-danger-fg text-sm"
          role="alert"
          hidden={!fieldError("email")}
        >
          {fieldError("email") ?? errors("emailRequired")}
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="loginPassword">{t("passwordLabel")}</Label>
        <div className="flex items-center gap-2">
          <Input
            id="loginPassword"
            name="password"
            type={visiblePassword ? "text" : "password"}
            autoComplete="current-password"
            maxLength={72}
            required
            error={Boolean(fieldError("password"))}
            aria-describedby={fieldError("password") ? "loginPassword-error" : undefined}
            onBlur={(event) => validateField("password", event.currentTarget.value)}
            onChange={(event) => validateField("password", event.currentTarget.value)}
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-pressed={visiblePassword}
            onClick={() => setVisiblePassword((visible) => !visible)}
          >
            {visiblePassword ? t("hidePassword") : t("showPassword")}
          </Button>
        </div>
        <p
          id="loginPassword-error"
          className="text-status-danger-fg text-sm"
          role="alert"
          hidden={!fieldError("password")}
        >
          {fieldError("password") ?? errors("passwordRequired")}
        </p>
      </div>

      <div className="text-right">
        <Link
          href="/forgot-password"
          className="text-link focus-visible:ring-focus-ring rounded-sm text-sm underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none"
        >
          {t("forgotPassword")}
        </Link>
      </div>

      <p className="text-status-danger-fg text-sm" role="alert" hidden={!state.message}>
        {errors(state.message ?? "loginInvalid")}
      </p>
      <AuthErrorReference errorId={state.errorId} />

      <Button type="submit" loading={pending} className="w-full">
        <span hidden={!pending}>{t("submitting")}</span>
        <span hidden={pending}>{t("submit")}</span>
      </Button>

      <p className="text-text-muted text-center text-sm leading-5">
        {t("registerPrompt")}{" "}
        <Link
          href={routes.register()}
          className="text-link focus-visible:ring-focus-ring rounded-sm font-semibold underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none"
        >
          {t("registerLink")}
        </Link>
      </p>
    </form>
  );
}
