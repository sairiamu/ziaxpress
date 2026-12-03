"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Plus, Minus } from "@/components/icons";

export type QuantityStepperProps = {
  quantity: number;
  maxQuantity: number;
  onChange: (qty: number) => void;
};

export function QuantityStepper({ quantity, maxQuantity, onChange }: QuantityStepperProps) {
  const t = useTranslations("product");

  const decrement = () => {
    if (quantity > 1) onChange(quantity - 1);
  };

  const increment = () => {
    if (quantity < maxQuantity) onChange(quantity + 1);
  };

  return (
    <div className="flex items-center gap-3">
      <span className="text-text-primary text-sm font-semibold">{t("quantity")}</span>
      <div className="border-border-strong bg-bg-panel flex items-center rounded-full border">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={decrement}
          disabled={quantity <= 1}
          aria-label={t("decrease")}
          className="h-9 w-9 rounded-full p-0"
        >
          <Minus className="h-4 w-4" />
        </Button>
        <span className="w-8 text-center text-sm font-bold">{quantity}</span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={increment}
          disabled={quantity >= maxQuantity}
          aria-label={t("increase")}
          className="h-9 w-9 rounded-full p-0"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
