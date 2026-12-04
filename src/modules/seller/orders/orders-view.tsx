"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import { OrdersViewModel, OrderRowViewModel } from "./view-models";
import { PageHeader } from "@/components/composites/page-header";
import { SearchBar } from "@/components/composites/search-bar";
import { DataTable, type Column } from "@/components/composites/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { NativeSelect } from "@/components/ui/native-select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { formatTzs } from "@/lib/money";
import { MessageSquare, Phone } from "@/components/icons";
import { verifyPaymentAction } from "./actions";
import { ORDER_STATUS_BADGE, PAYMENT_STATUS_BADGE } from "@/config/status-badges";

type OrdersViewProps = {
  model: OrdersViewModel;
  searchParams: { tab?: string; q?: string; sort?: string; page?: string };
};

export function OrdersView({ model, searchParams }: OrdersViewProps) {
  const t = useTranslations("sellerOrders");
  const tContact = useTranslations("contact");
  const router = useRouter();

  const [selectedOrderForVerify, setSelectedOrderForVerify] =
    React.useState<OrderRowViewModel | null>(null);
  const [selectedOrderForView, setSelectedOrderForView] = React.useState<OrderRowViewModel | null>(
    null
  );
  const [rejectionReason, setRejectionReason] = React.useState("");

  const handleTabChange = (val: string) => {
    const params = new URLSearchParams();
    if (val !== "all") params.set("tab", val);
    if (searchParams.q) params.set("q", searchParams.q);
    if (searchParams.sort) params.set("sort", searchParams.sort);
    router.push(`${routes.seller.orders()}?${params.toString()}`);
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const params = new URLSearchParams();
    if (searchParams.tab) params.set("tab", searchParams.tab);
    if (searchParams.q) params.set("q", searchParams.q);
    params.set("sort", e.target.value);
    router.push(`${routes.seller.orders()}?${params.toString()}`);
  };

  const columns: Column<OrderRowViewModel>[] = [
    {
      id: "order",
      header: t("columns.order"),
      cell: (item) => <span className="font-semibold">{item.id}</span>,
      priority: "primary",
      mobileLabel: t("columns.order"),
    },
    {
      id: "product",
      header: t("columns.product"),
      cell: (item) => (
        <div className="flex flex-col">
          <span className="font-medium">{item.itemsSummary}</span>
          {item.moreItemsCount > 0 && (
            <span className="text-text-muted text-xs">+{item.moreItemsCount} more</span>
          )}
        </div>
      ),
      priority: "primary",
      mobileLabel: t("columns.product"),
    },
    {
      id: "place",
      header: t("columns.place"),
      cell: (item) => (
        <div className="flex flex-col text-xs">
          <span className="font-medium">{item.location}</span>
          <span className="text-text-muted">{item.deliveryOptionName}</span>
        </div>
      ),
      priority: "secondary",
      mobileLabel: t("columns.place"),
    },
    {
      id: "contact",
      header: t("columns.contact"),
      cell: (item) => {
        if (!item.customerPhone) return <span className="text-text-muted text-xs">-</span>;
        const msg = encodeURIComponent(
          t("whatsappMessage", { name: item.customerName, orderId: item.id })
        );
        return (
          <div className="flex items-center gap-1.5">
            <a
              href={`https://wa.me/${item.customerPhone.replace(/[^0-9]/g, "")}?text=${msg}`}
              target="_blank"
              rel="noreferrer"
              className="bg-status-success-bg text-status-success-fg flex h-7 w-7 items-center justify-center rounded-full hover:opacity-90"
              aria-label={tContact("whatsapp")}
            >
              <MessageSquare className="h-3.5 w-3.5" />
            </a>
            <a
              href={`tel:${item.customerPhone}`}
              className="bg-bg-steel text-text-primary hover:bg-bg-steel-soft flex h-7 w-7 items-center justify-center rounded-full"
              aria-label={tContact("call")}
            >
              <Phone className="h-3.5 w-3.5" />
            </a>
          </div>
        );
      },
      align: "center",
      priority: "secondary",
      mobileLabel: t("columns.contact"),
    },
    {
      id: "status",
      header: t("columns.status"),
      cell: (item) => (
        <div className="flex flex-col items-center gap-1">
          <Badge variant={ORDER_STATUS_BADGE[item.fulfilmentStatus] || "neutral"}>
            {item.fulfilmentStatus}
          </Badge>
          <Badge variant={PAYMENT_STATUS_BADGE[item.paymentStatus] || "neutral"}>
            {item.paymentStatus}
          </Badge>
        </div>
      ),
      align: "center",
      priority: "primary",
      mobileLabel: t("columns.status"),
    },
    {
      id: "total",
      header: t("columns.total"),
      cell: (item) => formatTzs(item.total),
      align: "right",
      priority: "primary",
      mobileLabel: t("columns.total"),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />

      {/* Tabs */}
      <Tabs defaultValue={model.currentTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="bg-bg-steel flex overflow-x-auto p-1">
          <TabsTrigger value="all">
            {t("tabs.all")} ({model.counts.all})
          </TabsTrigger>
          <TabsTrigger value="needs_verification">
            {t("tabs.needsVerification")} ({model.counts.needsVerification})
          </TabsTrigger>
          <TabsTrigger value="awaiting_payment">
            {t("tabs.awaitingPayment")} ({model.counts.awaitingPayment})
          </TabsTrigger>
          <TabsTrigger value="in_progress">
            {t("tabs.inProgress")} ({model.counts.inProgress})
          </TabsTrigger>
          <TabsTrigger value="delivered">
            {t("tabs.delivered")} ({model.counts.delivered})
          </TabsTrigger>
          <TabsTrigger value="cancelled_expired">
            {t("tabs.cancelledExpired")} ({model.counts.cancelledExpired})
          </TabsTrigger>
          {model.counts.needsAttention > 0 && (
            <TabsTrigger value="needs_attention" className="text-status-danger-fg font-bold">
              {t("tabs.needsAttention")} ({model.counts.needsAttention})
            </TabsTrigger>
          )}
        </TabsList>
      </Tabs>

      {/* Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:w-80">
          <SearchBar
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            defaultValue={searchParams.q || ""}
            onSubmitQuery={(q) => {
              const params = new URLSearchParams();
              if (searchParams.tab) params.set("tab", searchParams.tab);
              if (q) params.set("q", q);
              if (searchParams.sort) params.set("sort", searchParams.sort);
              router.push(`${routes.seller.orders()}?${params.toString()}`);
            }}
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-text-muted text-sm">{t("sort.newest").split(" ")[0]}:</span>
          <NativeSelect
            value={searchParams.sort || "newest"}
            onChange={handleSortChange}
            aria-label="Sort orders"
          >
            <option value="newest">{t("sort.newest")}</option>
            <option value="oldest">{t("sort.oldest")}</option>
            <option value="highest-total">{t("sort.highestTotal")}</option>
          </NativeSelect>
        </div>
      </div>

      <DataTable
        data={model.orders}
        columns={columns}
        keyExtractor={(item) => item.id}
        totalPages={model.totalPages}
        page={model.page}
        actions={(item) => (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              className="text-xs"
              onClick={() => setSelectedOrderForView(item)}
            >
              View
            </Button>
            {item.paymentStatus === "submitted" && (
              <Button
                size="sm"
                className="bg-action-primary text-on-action-primary text-xs"
                onClick={() => setSelectedOrderForVerify(item)}
              >
                {t("verifyPaymentButton")}
              </Button>
            )}
          </div>
        )}
      />

      {/* View Read-Only Sheet */}
      <Sheet
        open={!!selectedOrderForView}
        onOpenChange={(open) => !open && setSelectedOrderForView(null)}
      >
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          {selectedOrderForView && (
            <div className="flex flex-col gap-6 py-4">
              <SheetHeader>
                <SheetTitle>Order Details: {selectedOrderForView.id}</SheetTitle>
                <SheetDescription>
                  Placed on {new Date(selectedOrderForView.createdAt).toLocaleString()}
                </SheetDescription>
              </SheetHeader>
              <div className="bg-bg-steel rounded-lg p-4 text-sm">
                <p>
                  <strong>Customer:</strong> {selectedOrderForView.customerName} (
                  {selectedOrderForView.customerPhone || "No phone"})
                </p>
                <p>
                  <strong>Delivery:</strong> {selectedOrderForView.deliveryOptionName} (
                  {selectedOrderForView.location})
                </p>
                <p>
                  <strong>Total:</strong> {formatTzs(selectedOrderForView.total)}
                </p>
                <p>
                  <strong>Status:</strong> {selectedOrderForView.fulfilmentStatus} /{" "}
                  {selectedOrderForView.paymentStatus}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <h4 className="font-semibold">Audit History</h4>
                {selectedOrderForView.auditLog.map((log, idx) => (
                  <div key={idx} className="border-border-subtle rounded border p-2 text-xs">
                    <span className="text-text-muted">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>{" "}
                    — <span className="font-semibold">{log.action}</span>: {log.details}
                  </div>
                ))}
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Verify Payment Sheet */}
      <Sheet
        open={!!selectedOrderForVerify}
        onOpenChange={(open) => !open && setSelectedOrderForVerify(null)}
      >
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          {selectedOrderForVerify && (
            <div className="flex flex-col gap-6 py-4">
              <SheetHeader>
                <SheetTitle>{t("verifySheet.title")}</SheetTitle>
                <SheetDescription>{t("verifySheet.description")}</SheetDescription>
              </SheetHeader>

              <div className="bg-bg-steel space-y-2 rounded-lg p-4 text-sm">
                <p>
                  <strong>Order ID:</strong> {selectedOrderForVerify.id}
                </p>
                <p>
                  <strong>{t("verifySheet.expectedAmount")}:</strong>{" "}
                  {formatTzs(selectedOrderForVerify.total)}
                </p>
                <p>
                  <strong>{t("verifySheet.payerPhone")}:</strong>{" "}
                  {selectedOrderForVerify.paymentDetails?.payerPhone || "-"}
                </p>
                <p>
                  <strong>{t("verifySheet.network")}:</strong>{" "}
                  {selectedOrderForVerify.paymentDetails?.network || "-"}
                </p>
                <p>
                  <strong>{t("verifySheet.reference")}:</strong>{" "}
                  {selectedOrderForVerify.paymentDetails?.reference || "-"}
                </p>
              </div>

              <div className="bg-status-warning-bg text-status-warning-fg rounded-lg p-3 text-xs font-medium">
                {t("verifySheet.warningNote")}
              </div>

              <div className="flex flex-col gap-3">
                <label className="text-sm font-semibold">
                  {t("verifySheet.rejectionReasonPrompt")}
                </label>
                <input
                  type="text"
                  className="bg-bg-input border-border-subtle rounded-lg border p-2 text-sm"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Reason if rejecting..."
                />
              </div>

              <div className="flex gap-3 pt-4">
                <form
                  action={async (fd) => {
                    fd.set("orderId", selectedOrderForVerify.id);
                    fd.set("action", "confirm");
                    await verifyPaymentAction(fd);
                    setSelectedOrderForVerify(null);
                    router.refresh();
                  }}
                  className="flex-1"
                >
                  <Button
                    type="submit"
                    className="bg-status-success-fg text-on-action-primary w-full"
                  >
                    {t("verifySheet.confirm")}
                  </Button>
                </form>

                <form
                  action={async (fd) => {
                    if (!rejectionReason) {
                      alert(t("verifySheet.reasonRequired"));
                      return;
                    }
                    fd.set("orderId", selectedOrderForVerify.id);
                    fd.set("action", "reject");
                    fd.set("rejectionReason", rejectionReason);
                    await verifyPaymentAction(fd);
                    setSelectedOrderForVerify(null);
                    setRejectionReason("");
                    router.refresh();
                  }}
                  className="flex-1"
                >
                  <Button type="submit" variant="destructive" className="w-full">
                    {t("verifySheet.reject")}
                  </Button>
                </form>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
