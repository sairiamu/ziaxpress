import * as React from "react";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Smartphone } from "@/components/icons";

export type PaymentBoxProps = {
  paymentTypes: ("mobile_money" | "bank_transfer")[];
};

export function PaymentBox({ paymentTypes }: PaymentBoxProps) {
  const t = useTranslations("paymentBox");

  return (
    <Card className="bg-bg-raised border-border-subtle p-5 shadow-sm">
      <h3 className="text-text-primary mb-3 text-sm font-bold tracking-tight">{t("title")}</h3>
      <div className="mb-3 flex flex-wrap gap-2">
        {paymentTypes.includes("mobile_money") && (
          <Badge variant="info" className="gap-1.5 px-3 py-1">
            <Smartphone className="h-3.5 w-3.5" />
            <span>{t("mobileMoney")}</span>
          </Badge>
        )}
        {paymentTypes.includes("bank_transfer") && (
          <Badge variant="neutral" className="gap-1.5 px-3 py-1">
            <CreditCard className="h-3.5 w-3.5" />
            <span>{t("bankTransfer")}</span>
          </Badge>
        )}
      </div>
      <p className="text-text-muted text-xs leading-relaxed">{t("note")}</p>
    </Card>
  );
}
