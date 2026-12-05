"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("sellerError");

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <h2 className="text-status-danger-fg text-xl font-bold">{t("title")}</h2>
      <p className="text-text-muted max-w-sm text-sm">{t("description")}</p>
      {error.digest ? (
        <p className="text-text-muted text-xs">{t("reference", { digest: error.digest })}</p>
      ) : null}
      <Button onClick={() => reset()} className="bg-action-primary text-on-action-primary">
        {t("tryAgain")}
      </Button>
    </div>
  );
}
