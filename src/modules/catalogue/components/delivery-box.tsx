import * as React from "react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { formatTzs } from "@/lib/money";
import { Truck } from "@/components/icons";

export type DeliveryBoxProps = {
  delivery: {
    regionNames: string[];
    minFeeTzs?: number;
    pickup: boolean;
  };
};

export function DeliveryBox({ delivery }: DeliveryBoxProps) {
  const t = useTranslations("deliveryBox");
  const hasAreas = delivery.regionNames && delivery.regionNames.length > 0;
  const summaryParts: string[] = [];

  if (delivery.minFeeTzs !== undefined) {
    summaryParts.push(t("from", { price: formatTzs(delivery.minFeeTzs) }));
  }
  if (delivery.pickup) {
    summaryParts.push(t("pickup"));
  }

  const summaryText =
    summaryParts.join(" • ") || (hasAreas ? delivery.regionNames.join(", ") : t("none"));

  return (
    <Card className="bg-bg-raised border-border-subtle p-5 shadow-sm">
      <details className="group">
        <summary className="text-text-primary flex cursor-pointer items-center justify-between text-sm font-semibold focus:outline-none">
          <div className="flex items-center gap-2">
            <Truck className="text-action-primary h-4 w-4" />
            <span>
              {t("title")}: {summaryText}
            </span>
          </div>
          <span className="text-link text-xs transition-transform group-open:rotate-180">▼</span>
        </summary>
        <div className="border-border-subtle text-text-muted mt-3 space-y-2 border-t pt-3 text-xs">
          {hasAreas && <p>{t("areas", { areas: delivery.regionNames.join(", ") })}</p>}
          {delivery.pickup && <p>✓ {t("pickup")}</p>}
        </div>
      </details>
    </Card>
  );
}
