import * as React from "react";
import { useTranslations } from "next-intl";
import { StockMovementItem } from "@/dev/fixtures/seller/store";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type StockHistoryCardProps = {
  movements: StockMovementItem[];
};

export function StockHistoryCard({ movements }: StockHistoryCardProps) {
  const t = useTranslations("sellerProducts");

  if (!movements || movements.length === 0) {
    return (
      <Card variant="raised">
        <CardHeader>
          <CardTitle>{t("stockHistory.title")}</CardTitle>
          <CardDescription>{t("stockHistory.empty")}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card variant="raised">
      <CardHeader>
        <CardTitle>{t("stockHistory.title")}</CardTitle>
        <CardDescription>Append-only audit log of manual and order adjustments.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-border-subtle text-text-muted border-b">
                <th className="pb-2 font-medium">{t("stockHistory.columns.date")}</th>
                <th className="pb-2 font-medium">{t("stockHistory.columns.delta")}</th>
                <th className="pb-2 font-medium">{t("stockHistory.columns.result")}</th>
                <th className="pb-2 font-medium">{t("stockHistory.columns.reason")}</th>
                <th className="pb-2 font-medium">{t("stockHistory.columns.source")}</th>
              </tr>
            </thead>
            <tbody className="divide-border-subtle divide-y">
              {movements.map((m) => {
                const isPositive = m.delta > 0;
                return (
                  <tr key={m.id} className="hover:bg-bg-steel/10">
                    <td className="text-text-muted py-2.5 whitespace-nowrap">
                      {new Date(m.createdAt).toLocaleString()}
                    </td>
                    <td className="py-2.5 font-semibold">
                      <span
                        className={isPositive ? "text-status-success-fg" : "text-status-danger-fg"}
                      >
                        {isPositive ? `+${m.delta}` : m.delta}
                      </span>
                    </td>
                    <td className="py-2.5 font-medium tabular-nums">{m.resultingStock}</td>
                    <td className="text-text-primary py-2.5">
                      {m.variantLabel && (
                        <span className="text-text-muted mr-1 font-semibold">
                          [{m.variantLabel}]
                        </span>
                      )}
                      {m.reason}
                    </td>
                    <td className="py-2.5">
                      <Badge variant="neutral" size="sm">
                        {m.source}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
