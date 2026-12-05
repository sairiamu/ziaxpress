"use client";

import { useTranslations } from "next-intl";

export function AuthErrorReference({ errorId }: { errorId?: string }) {
  const t = useTranslations("auth.errors");
  if (!errorId) return null;

  return (
    <p className="text-text-muted text-center text-xs">{t("errorReference", { id: errorId })}</p>
  );
}
