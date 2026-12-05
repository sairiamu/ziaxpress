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
import {
  registrationFields,
  type AuthErrorKey,
  type RegistrationField,
} from "@/modules/auth/schemas";
import { registerAction } from "@/server/auth/actions";

export function RegisterForm({
  locale,
  sellerIntent,
}: {
  locale: "sw" | "en";
  sellerIntent: boolean;
}) {
  const [state, formAction, pending] = useActionState(registerAction, initialAuthActionState);
  const [visiblePassword, setVisiblePassword] = useState(false);
  const [hintErrors, setHintErrors] = useState<Partial<Record<RegistrationField, AuthErrorKey>>>(
    {}
  );
  const t = useTranslations("auth.register");
  const errors = useTranslations("auth.errors");

  function validateField(field: RegistrationField, value: string) {
    const result = registrationFields[field].safeParse(value);
    setHintErrors((current) => ({
      ...current,
      [field]: result.success ? undefined : (result.error.issues[0]?.message as AuthErrorKey),
    }));
  }

  function fieldError(field: RegistrationField): string | null {
    const errorKey = state.fieldErrors?.[field] ?? hintErrors[field];
    return errorKey ? errors(errorKey) : null;
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="intent" value={sellerIntent ? "seller" : "customer"} />

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="fullName">{t("fullNameLabel")}</Label>
        <Input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          maxLength={120}
          required
          placeholder={t("fullNamePlaceholder")}
          error={Boolean(fieldError("fullName"))}
          aria-describedby={fieldError("fullName") ? "fullName-error" : undefined}
          onBlur={(event) => validateField("fullName", event.currentTarget.value)}
          onChange={(event) => validateField("fullName", event.currentTarget.value)}
        />
        <p
          id="fullName-error"
          className="text-status-danger-fg text-sm"
          role="alert"
          hidden={!fieldError("fullName")}
        >
          {fieldError("fullName") ?? errors("nameRequired")}
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="registerEmail">{t("emailLabel")}</Label>
        <Input
          id="registerEmail"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={254}
          required
          placeholder={t("emailPlaceholder")}
          error={Boolean(fieldError("email"))}
          aria-describedby={fieldError("email") ? "registerEmail-error" : undefined}
          onBlur={(event) => validateField("email", event.currentTarget.value)}
          onChange={(event) => validateField("email", event.currentTarget.value)}
        />
        <p
          id="registerEmail-error"
          className="text-status-danger-fg text-sm"
          role="alert"
          hidden={!fieldError("email")}
        >
          {fieldError("email") ?? errors("emailRequired")}
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="registerPassword">{t("passwordLabel")}</Label>
        <div className="flex items-center gap-2">
          <Input
            id="registerPassword"
            name="password"
            type={visiblePassword ? "text" : "password"}
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
            error={Boolean(fieldError("password"))}
            aria-describedby={fieldError("password") ? "registerPassword-error" : undefined}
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
          id="registerPassword-error"
          className="text-status-danger-fg text-sm"
          role="alert"
          hidden={!fieldError("password")}
        >
          {fieldError("password") ?? errors("passwordRequired")}
        </p>
      </div>

      <div>
        <label
          htmlFor="terms"
          className="text-text-primary flex items-start gap-2 text-sm leading-5"
        >
          <input
            id="terms"
            name="terms"
            value="accepted"
            type="checkbox"
            required
            className="accent-action-primary mt-1 h-4 w-4 shrink-0 rounded-sm"
            aria-describedby={state.fieldErrors?.terms ? "terms-error" : undefined}
          />
          <span>{t("termsLabel")}</span>
        </label>
        <p
          id="terms-error"
          className="text-status-danger-fg mt-1 text-sm"
          role="alert"
          hidden={!state.fieldErrors?.terms}
        >
          {errors(state.fieldErrors?.terms ?? "termsRequired")}
        </p>
      </div>

      <p
        className="text-status-danger-fg text-sm"
        role="alert"
        hidden={!state.message || state.message === "resendSent"}
      >
        {errors(state.message ?? "registrationUnavailable")}
      </p>
      <AuthErrorReference errorId={state.errorId} />

      <Button type="submit" loading={pending} className="mt-1 w-full">
        <span hidden={!pending}>{t("submitting")}</span>
        <span hidden={pending || sellerIntent}>{t("submit")}</span>
        <span hidden={pending || !sellerIntent}>{t("sellerSubmit")}</span>
      </Button>

      <p className="text-text-muted text-center text-sm leading-5">
        {t("loginPrompt")}{" "}
        <Link
          href={routes.login()}
          className="text-link focus-visible:ring-focus-ring rounded-sm font-semibold underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:outline-none"
        >
          {t("loginLink")}
        </Link>
      </p>
    </form>
  );
}
