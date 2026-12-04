"use client";

import * as React from "react";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import { X, AlertCircle } from "@/components/icons";

type StockAlertsBannerProps = {
  lowStockCount: number;
  outOfStockCount: number;
};

export function StockAlertsBanner({ lowStockCount, outOfStockCount }: StockAlertsBannerProps) {
  const t = useTranslations("sellerProducts");
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || (lowStockCount === 0 && outOfStockCount === 0)) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Stock alerts"
      className="bg-status-warning-bg border-border-subtle text-status-warning-fg relative flex flex-col gap-2 rounded-lg border p-3.5 text-sm shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="flex flex-col gap-1">
            {outOfStockCount > 0 && (
              <div className="text-status-danger-fg font-bold">
                {t("stockAlerts.bannerOut", { count: outOfStockCount })}
                <Link
                  href={`${routes.seller.products()}?tab=empty`}
                  className="ml-2 underline hover:opacity-80"
                >
                  {t("stockAlerts.linkLowStock")}
                </Link>
              </div>
            )}
            {lowStockCount > 0 && (
              <div className="font-semibold">
                {t("stockAlerts.bannerLow", { count: lowStockCount })}
                <Link
                  href={`${routes.seller.products()}?tab=low`}
                  className="ml-2 underline hover:opacity-80"
                >
                  {t("stockAlerts.linkLowStock")}
                </Link>
              </div>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="text-text-muted hover:text-text-primary rounded p-1"
          aria-label="Dismiss stock banner"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
