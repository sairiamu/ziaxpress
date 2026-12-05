"use client";

import { useTranslations } from "next-intl";

export function AuthErrorReference({ errorId }: { errorId?: string }) {
  const t = useTranslations("auth.errors");
  return (
    <p className="text-text-muted text-center text-xs" hidden={!errorId}>
      {t("errorReference", { id: errorId ?? "--------" })}
    </p>
  );
}
