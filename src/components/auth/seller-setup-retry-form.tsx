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
      <div className="text-status-danger-fg text-sm" role="alert" hidden={!state.message}>
        <p>{errors(state.message ?? "sellerSetupRetryFailed")}</p>
        <p hidden={!state.errorId}>{t("errorReference", { id: state.errorId ?? "--------" })}</p>
      </div>
      <Button type="submit" loading={pending}>
        <span hidden={!pending}>{t("retrying")}</span>
        <span hidden={pending}>{t("tryAgain")}</span>
      </Button>
    </form>
  );
}
