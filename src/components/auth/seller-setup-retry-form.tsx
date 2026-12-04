"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { initialAuthActionState } from "@/modules/auth/action-state";
import { retrySellerSetupAction } from "@/server/auth/actions";

export function SellerSetupRetryForm({ locale }: { locale: "sw" | "en" }) {
  const [state, formAction, pending] = useActionState(
    retrySellerSetupAction,
    initialAuthActionState
  );
  const t = useTranslations("auth.verifyEmail");
  const errors = useTranslations("auth.errors");

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="locale" value={locale} />
      {state.message && (
        <p className="text-status-danger-fg text-sm" role="alert">
          {errors(state.message)}
        </p>
      )}
      <Button type="submit" loading={pending}>
        {pending ? t("retrying") : t("tryAgain")}
      </Button>
    </form>
  );
}
