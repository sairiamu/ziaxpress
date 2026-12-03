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
      <div className="flex flex-col gap-6">
        <PageHeader title={t("title")} description={t("description")} />
        {model.sellerStatus === "pending_review" && (
          <div className="bg-status-warning-bg text-status-warning-fg border-border-subtle rounded-xl border p-4 text-sm font-medium">
            {t("pendingReviewBanner")}
          </div>
        )}
        {model.sellerStatus === "suspended" && (
          <div className="bg-status-danger-bg text-status-danger-fg border-border-subtle rounded-xl border p-4 text-sm font-medium">
            {t("suspendedBanner")}
          </div>
        )}
        <EmptyState
          title={t("emptyProductsTitle")}
          description={t("emptyProductsHint")}
          action={
            <Button asChild className="bg-action-primary text-on-action-primary">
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
      header: tOrders("columns.orderId"),
      cell: (item) => <span className="font-semibold">{item.id}</span>,
      priority: "primary",
      mobileLabel: tOrders("columns.orderId"),
    },
    {
      id: "product",
      header: tOrders("columns.product"),
      cell: (item) => (
        <div className="max-w-xs truncate">
          <span className="font-medium">{item.productTitle}</span>
          <span className="text-text-muted ml-1 text-xs">(Qty: {item.quantity})</span>
        </div>
      ),
      priority: "primary",
      mobileLabel: tOrders("columns.product"),
    },
    {
      id: "stock",
      header: t("stats.lowOrOutOfStock"),
      cell: (item) => (
        <span className={item.stockLeft <= 5 ? "text-status-danger-fg font-bold" : ""}>
          {item.stockLeft} left
        </span>
      ),
      priority: "secondary",
      mobileLabel: "Stock left",
    },
    {
      id: "customer",
      header: "Customer",
      cell: (item) => item.customerName,
      priority: "secondary",
      mobileLabel: "Customer",
    },
    {
      id: "payment",
      header: "Payment",
      cell: (item) => (
        <Badge variant={PAYMENT_STATUS_BADGE[item.paymentStatus] || "neutral"}>
          {item.paymentStatus}
        </Badge>
      ),
      align: "center",
      priority: "secondary",
      mobileLabel: "Payment",
    },
    {
      id: "status",
      header: tOrders("columns.status"),
      cell: (item) => (
        <Badge variant={ORDER_STATUS_BADGE[item.fulfilmentStatus] || "neutral"}>
          {item.fulfilmentStatus}
        </Badge>
      ),
      align: "center",
      priority: "primary",
      mobileLabel: tOrders("columns.status"),
    },
    {
      id: "total",
      header: tOrders("columns.total"),
      cell: (item) => formatTzs(item.total),
      align: "right",
      priority: "primary",
      mobileLabel: tOrders("columns.total"),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />

      {model.sellerStatus === "pending_review" && (
        <div className="bg-status-warning-bg text-status-warning-fg border-border-subtle rounded-xl border p-4 text-sm font-medium">
          {t("pendingReviewBanner")}
        </div>
      )}
      {model.sellerStatus === "suspended" && (
        <div className="bg-status-danger-bg text-status-danger-fg border-border-subtle rounded-xl border p-4 text-sm font-medium">
          {t("suspendedBanner")}
        </div>
      )}

      {/* 4 Stat Cards linking to filtered views */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-text-primary text-lg font-bold">{t("recentOrders")}</h3>
          <div className="w-full sm:w-72">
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
            <Button asChild size="sm" variant="outline" className="text-xs">
              <Link href={`${routes.seller.orders()}?q=${item.id}`}>View</Link>
            </Button>
          )}
        />
      </div>
    </div>
  );
}
