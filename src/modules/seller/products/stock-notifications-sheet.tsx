"use client";

import * as React from "react";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { StockAlertItem } from "@/dev/fixtures/seller/store";
import { markStockAlertReadAction } from "./actions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Bell } from "@/components/icons";
import { useRouter } from "@/i18n/navigation";

type StockNotificationsSheetProps = {
  alerts: StockAlertItem[];
};

export function StockNotificationsSheet({ alerts }: StockNotificationsSheetProps) {
  const t = useTranslations("sellerProducts");
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const unreadCount = alerts.filter((a) => !a.read).length;

  const handleMarkAll = async () => {
    await markStockAlertReadAction("all");
    router.refresh();
  };

  const handleMarkOne = async (id: string) => {
    await markStockAlertReadAction(id);
    router.refresh();
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label={t("stockAlerts.bellTooltip")}
          className="bg-bg-panel border-border-subtle hover:bg-bg-steel-soft relative flex h-9 w-9 items-center justify-center rounded-full border shadow-sm transition-colors"
        >
          <Bell className="text-text-primary h-4 w-4" />
          {unreadCount > 0 && (
            /* token-check-ignore: unread count badge */
            <span className="bg-status-danger-fg absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold text-white">
              {unreadCount}
            </span>
          )}
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader className="mb-4 flex flex-row items-center justify-between">
          <SheetTitle className="text-base font-bold">{t("stockAlerts.sheetTitle")}</SheetTitle>
          {unreadCount > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleMarkAll}
              className="text-action-primary text-xs"
            >
              {t("stockAlerts.markAllRead")}
            </Button>
          )}
        </SheetHeader>

        <div className="flex flex-col gap-3 overflow-y-auto pr-1">
          {alerts.length === 0 ? (
            <p className="text-text-muted py-8 text-center text-sm">{t("stockAlerts.empty")}</p>
          ) : (
            alerts.map((alert) => (
              <div
                key={alert.id}
                className={`border-border-subtle flex flex-col gap-2 rounded-lg border p-3 text-sm transition-colors ${
                  !alert.read ? "bg-bg-panel font-medium shadow-sm" : "bg-bg-steel/10 opacity-75"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={alert.type === "out_of_stock" ? "solid-danger" : "warning"}
                      size="sm"
                    >
                      {alert.type === "out_of_stock" ? "Out of Stock" : "Low Stock"}
                    </Badge>
                    <span className="text-text-muted text-xs">
                      {new Date(alert.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  {!alert.read && (
                    <button
                      type="button"
                      onClick={() => handleMarkOne(alert.id)}
                      className="text-action-primary text-xs hover:underline"
                    >
                      {t("stockAlerts.markRead")}
                    </button>
                  )}
                </div>
                <p className="text-text-primary text-xs">
                  {alert.type === "out_of_stock"
                    ? t("stockAlerts.alertOut", { title: alert.productTitle })
                    : t("stockAlerts.alertLow", {
                        title: alert.productTitle,
                        count: alert.quantity,
                      })}
                </p>
              </div>
            ))
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
