"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import { DashboardViewModel } from "./view-models";
import { PageHeader } from "@/components/composites/page-header";
import { StatCard } from "@/components/composites/stat-card";
import { EmptyState } from "@/components/composites/empty-state";
import { DataTable, type Column } from "@/components/composites/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SearchBar } from "@/components/composites/search-bar";
import { formatTzs } from "@/lib/money";
import { ORDER_STATUS_BADGE, PAYMENT_STATUS_BADGE } from "@/config/status-badges";
import { cn } from "@/lib/utils";
import { StockAlertsBanner } from "@/modules/seller/products/stock-alerts-banner";

type DashboardViewProps = {
  model: DashboardViewModel;
  searchQuery?: string;
};

export function DashboardView({ model, searchQuery = "" }: DashboardViewProps) {
  const t = useTranslations("sellerDashboard");
  const tOrders = useTranslations("sellerOrders");
  const router = useRouter();

  if (!model.hasProducts) {
    return (
      <div className="flex flex-col gap-3">
        <PageHeader title={t("title")} description={t("description")} />
        {model.sellerStatus === "pending_review" && (
          <div className="bg-status-warning-bg text-status-warning-fg border-border-subtle rounded-lg border p-3 text-xs font-medium">
            {t("pendingReviewBanner")}
          </div>
        )}
        {model.sellerStatus === "suspended" && (
          <div className="bg-status-danger-bg text-status-danger-fg border-border-subtle rounded-lg border p-3 text-xs font-medium">
            {t("suspendedBanner")}
          </div>
        )}
        <EmptyState
          title={t("emptyProductsTitle")}
          description={t("emptyProductsHint")}
          action={
            <Button asChild className="bg-action-primary text-on-action-primary h-8 text-xs">
              <Link href={routes.seller.productsNew()}>{t("addProductCta")}</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const columns: Column<(typeof model.recentOrders)[number]>[] = [
    {
      id: "id",
      header: tOrders("columns.order"),
      cell: (item) => <span className="font-semibold whitespace-nowrap">{item.id}</span>,
      priority: "primary",
      mobileLabel: tOrders("columns.order"),
      width: "96px",
    },
    {
      id: "product",
      header: tOrders("columns.product"),
      cell: (item) => (
        <span className="block truncate font-medium" title={item.productTitle}>
          {item.productTitle}
        </span>
      ),
      priority: "primary",
      mobileLabel: tOrders("columns.product"),
    },
    {
      id: "qty",
      header: tOrders("columns.qty"),
      cell: (item) => <span className="tabular-nums">{item.quantity}</span>,
      align: "center",
      priority: "secondary",
      mobileLabel: tOrders("columns.qty"),
      width: "48px",
    },
    {
      id: "stock",
      header: tOrders("columns.stock"),
      cell: (item) => {
        const stock = item.stockLeft;
        const isOut = stock === 0;
        const isLow = stock > 0 && stock <= 5;
        return (
          <span
            className={cn(
              "font-medium tabular-nums",
              isOut && "text-status-danger-fg font-bold",
              isLow && "text-status-warning-fg font-semibold"
            )}
          >
            {stock}
          </span>
        );
      },
      align: "center",
      priority: "secondary",
      mobileLabel: tOrders("columns.stock"),
      width: "56px",
    },
    {
      id: "customer",
      header: tOrders("columns.customer"),
      /* token-check-ignore: table column width */
      cell: (item) => <span className="block truncate">{item.customerName}</span>,
      priority: "secondary",
      mobileLabel: tOrders("columns.customer"),
      width: "130px",
    },
    {
      id: "payment",
      header: tOrders("columns.payment"),
      cell: (item) => {
        const variant = PAYMENT_STATUS_BADGE[item.paymentStatus] || "neutral";
        const labelKey = `statuses.${item.paymentStatus === "awaiting_payment" ? "awaitingPayment" : item.paymentStatus}`;
        const translated = tOrders.has(labelKey) ? tOrders(labelKey) : item.paymentStatus;
        return <Badge variant={variant}>{translated}</Badge>;
      },
      align: "center",
      priority: "secondary",
      mobileLabel: tOrders("columns.payment"),
      width: "130px",
    },
    {
      id: "status",
      header: tOrders("columns.status"),
      cell: (item) => {
        const variant = ORDER_STATUS_BADGE[item.fulfilmentStatus] || "neutral";
        const labelKey = `statuses.${item.fulfilmentStatus}`;
        const translated = tOrders.has(labelKey) ? tOrders(labelKey) : item.fulfilmentStatus;
        return <Badge variant={variant}>{translated}</Badge>;
      },
      align: "center",
      priority: "primary",
      mobileLabel: tOrders("columns.status"),
      width: "100px",
    },
    {
      id: "total",
      header: tOrders("columns.total"),
      cell: (item) => <span className="font-medium tabular-nums">{formatTzs(item.total)}</span>,
      align: "right",
      priority: "primary",
      mobileLabel: tOrders("columns.total"),
      width: "96px",
    },
  ];

  return (
    <div className="flex flex-col gap-3">
      <PageHeader title={t("title")} description={t("description")} />

      <StockAlertsBanner
        lowStockCount={model.stats.lowStockCount}
        outOfStockCount={model.stats.outOfStockCount}
      />

      {model.sellerStatus === "pending_review" && (
        <div className="bg-status-warning-bg text-status-warning-fg border-border-subtle rounded-lg border p-3 text-xs font-medium">
          {t("pendingReviewBanner")}
        </div>
      )}
      {model.sellerStatus === "suspended" && (
        <div className="bg-status-danger-bg text-status-danger-fg border-border-subtle rounded-lg border p-3 text-xs font-medium">
          {t("suspendedBanner")}
        </div>
      )}

      {/* 4 Stat Cards linking to filtered views */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Link href={`${routes.seller.orders()}?tab=needs_verification`}>
          <StatCard
            label={t("stats.needsVerification")}
            value={model.stats.needsVerificationCount}
            hint="Requires payment check"
          />
        </Link>
        <Link href={`${routes.seller.orders()}?tab=awaiting_payment`}>
          <StatCard
            label={t("stats.awaitingPayment")}
            value={model.stats.awaitingPaymentCount}
            hint="Pending buyer payment"
          />
        </Link>
        <Link href={`${routes.seller.orders()}?tab=in_progress`}>
          <StatCard
            label={t("stats.inProgress")}
            value={model.stats.inProgressCount}
            hint="Active processing orders"
          />
        </Link>
        <Link href={`${routes.seller.products()}?tab=empty`}>
          <StatCard
            label={t("stats.lowOrOutOfStock")}
            value={model.stats.lowOrOutOfStockCount}
            hint="Items requiring restock"
          />
        </Link>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h3 className="text-text-primary text-sm font-bold whitespace-nowrap">
            {t("recentOrders")}
          </h3>
          {/* token-check-ignore: search bar max width */}
          <div className="w-[280px] max-w-[320px]">
            <SearchBar
              placeholder="Search recent orders..."
              aria-label="Search recent orders"
              defaultValue={searchQuery}
              onSubmitQuery={(q) => {
                const p = new URLSearchParams(window.location.search);
                if (q) p.set("q", q);
                else p.delete("q");
                router.push(`?${p.toString()}`);
              }}
            />
          </div>
        </div>

        <DataTable
          data={model.recentOrders}
          columns={columns}
          keyExtractor={(item) => item.id}
          actions={(item) => (
            <Button asChild size="sm" variant="outline" className="h-7 px-2 text-xs">
              <Link href={`${routes.seller.orders()}?q=${item.id}`}>View</Link>
            </Button>
          )}
        />
      </div>
    </div>
  );
}
