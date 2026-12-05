"use client";

import { useActionState, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { initialAuthActionState } from "@/modules/auth/action-state";
import { AuthErrorReference } from "@/components/auth/auth-error-reference";
import { resendConfirmationAction } from "@/server/auth/actions";

export function ResendConfirmationForm({
  locale,
  email,
  intent,
  next,
}: {
  locale: "sw" | "en";
  email?: string;
  intent: "customer" | "seller";
  next: string;
}) {
  const [state, formAction, pending] = useActionState(
    resendConfirmationAction,
    initialAuthActionState
  );
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [now, setNow] = useState(0);
  const t = useTranslations("auth.verifyEmail");
  const errors = useTranslations("auth.errors");
  const fieldError = state.fieldErrors?.email;
  const secondsLeft = Math.max(0, Math.ceil((cooldownUntil - now) / 1000));

  useEffect(() => {
    if (cooldownUntil === 0) return;
    const updateNow = () => {
      const currentTime = Date.now();
      setNow(currentTime);
      if (currentTime >= cooldownUntil) setCooldownUntil(0);
    };
    updateNow();
    const interval = window.setInterval(updateNow, 1000);
    return () => window.clearInterval(interval);
  }, [cooldownUntil]);

  return (
    <form
      action={formAction}
      className="flex flex-col gap-3"
      onSubmit={() => {
        const until = Date.now() + 60_000;
        setCooldownUntil(until);
        setNow(Date.now());
      }}
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="intent" value={intent} />
      <input type="hidden" name="next" value={next} />

      {email ? (
        <>
          <input type="hidden" name="email" value={email} />
          <p className="text-text-primary text-sm leading-5">
            {t("sentTo")}{" "}
            <strong className="[overflow-wrap:anywhere]" translate="no">
              {email}
            </strong>
          </p>
        </>
      ) : (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="resendEmail">{t("emailLabel")}</Label>
          <Input
            id="resendEmail"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={254}
            required
            placeholder={t("emailPlaceholder")}
            error={Boolean(fieldError)}
            aria-describedby={fieldError ? "resendEmail-error" : undefined}
          />
          <p
            id="resendEmail-error"
            className="text-status-danger-fg text-sm"
            role="alert"
            hidden={!fieldError}
          >
            {errors(fieldError ?? "emailRequired")}
          </p>
        </div>
      )}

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
        {errors(state.message ?? "resendSent")}
      </p>
      <AuthErrorReference errorId={state.errorId} />

      <Button
        type="submit"
        variant="secondary"
        disabled={pending || secondsLeft > 0}
        loading={pending}
      >
        <span hidden={!pending}>{t("sending")}</span>
        <span hidden={pending || secondsLeft === 0}>
          {t("resendCountdown", { seconds: secondsLeft })}
        </span>
        <span hidden={pending || secondsLeft > 0}>{t("resend")}</span>
      </Button>
    </form>
  );
}
