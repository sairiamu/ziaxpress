"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { formatTzs } from "@/lib/money";

export type StickyOrderBarProps = {
  price: number;
  isPriceFrom?: boolean;
  disabled?: boolean;
  onOrderNow: () => void;
  orderNowLabel?: string;
};

export function StickyOrderBar({
  price,
  isPriceFrom = false,
  disabled = false,
  onOrderNow,
  orderNowLabel,
}: StickyOrderBarProps) {
  const t = useTranslations("product");
  const label = orderNowLabel || t("orderNow");

  return (
    <div className="bg-bg-panel border-border-subtle z-sticky fixed right-0 bottom-0 left-0 flex items-center justify-between border-t p-4 shadow-lg md:hidden">
      <div>
        <div className="text-text-muted text-xs font-semibold uppercase">
          {isPriceFrom ? t("priceFrom") : ""}
        </div>
        <div className="text-text-primary text-lg font-bold">{formatTzs(price)}</div>
      </div>
      <Button
        type="button"
        disabled={disabled}
        onClick={onOrderNow}
        className="bg-action-primary text-on-action-primary hover:bg-action-primary-hover h-11 rounded-full px-8 text-sm font-bold shadow-md"
      >
        {label}
      </Button>
    </div>
  );
}
