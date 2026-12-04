"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import { PaymentsViewModel, PaymentRowViewModel } from "./view-models";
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
import { verifyPaymentAction } from "@/modules/seller/orders/actions";
import { savePaymentInstructionsAction } from "./actions";
import { PAYMENT_STATUS_BADGE } from "@/config/status-badges";
import { EmptyState } from "@/components/composites/empty-state";
import { Wallet } from "@/components/icons";

type PaymentsViewProps = {
  model: PaymentsViewModel;
  searchParams: { tab?: string; q?: string; sort?: string; page?: string };
};

export function PaymentsView({ model, searchParams }: PaymentsViewProps) {
  const t = useTranslations("sellerPayments");
  const router = useRouter();

  const [selectedPaymentForReview, setSelectedPaymentForReview] =
    React.useState<PaymentRowViewModel | null>(null);
  const [rejectionReason, setRejectionReason] = React.useState("");
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  const handleTabChange = (val: string) => {
    const params = new URLSearchParams();
    if (val !== "to_verify") params.set("tab", val);
    if (searchParams.q) params.set("q", searchParams.q);
    if (searchParams.sort) params.set("sort", searchParams.sort);
    router.push(`${routes.seller.payments()}?${params.toString()}`);
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const params = new URLSearchParams();
    if (searchParams.tab) params.set("tab", searchParams.tab);
    if (searchParams.q) params.set("q", searchParams.q);
    params.set("sort", e.target.value);
    router.push(`${routes.seller.payments()}?${params.toString()}`);
  };

  const showStatusColumn = model.currentTab === "verified" || model.currentTab === "rejected";

  const columns: Column<PaymentRowViewModel>[] = [
    {
      id: "order",
      header: t("columns.order"),
      cell: (item) => <span className="font-semibold">{item.id}</span>,
      priority: "primary",
      mobileLabel: t("columns.order"),
    },
    {
      id: "payer",
      header: t("columns.payer"),
      cell: (item) => (
        <div className="flex flex-col">
          <span className="font-medium">{item.customerName}</span>
          <span className="text-text-muted text-xs">{item.payerPhone || "-"}</span>
        </div>
      ),
      priority: "primary",
      mobileLabel: t("columns.payer"),
    },
    {
      id: "network",
      header: t("columns.network"),
      cell: (item) => <span>{item.network || "-"}</span>,
      priority: "secondary",
      mobileLabel: t("columns.network"),
    },
    {
      id: "reference",
      header: t("columns.reference"),
      cell: (item) => <span className="font-mono text-xs">{item.reference || "-"}</span>,
      priority: "secondary",
      mobileLabel: t("columns.reference"),
    },
    ...(showStatusColumn
      ? [
          {
            id: "status",
            header: t("columns.status"),
            cell: (item: PaymentRowViewModel) => (
              <Badge variant={PAYMENT_STATUS_BADGE[item.paymentStatus] || "neutral"}>
                {item.paymentStatus}
              </Badge>
            ),
            align: "center" as const,
            priority: "primary" as const,
            mobileLabel: t("columns.status"),
          },
        ]
      : []),
    {
      id: "amount",
      header: t("columns.amount"),
      cell: (item) => formatTzs(item.amount),
      align: "right",
      priority: "primary",
      mobileLabel: t("columns.amount"),
    },
  ];

  const hasInstructions =
    model.instructions.mobileMoney.length > 0 || model.instructions.bankTransfer.length > 0;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="bg-status-success-bg text-status-success-fg rounded-lg p-3 text-sm font-medium shadow-sm"
        >
          {toastMessage}
        </div>
      )}

      {/* Tabs */}
      <Tabs defaultValue={model.currentTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="bg-bg-steel flex overflow-x-auto p-1">
          <TabsTrigger value="to_verify">
            {t("tabs.toVerify")} ({model.counts.toVerify})
          </TabsTrigger>
          <TabsTrigger value="verified">
            {t("tabs.verified")} ({model.counts.verified})
          </TabsTrigger>
          <TabsTrigger value="rejected">
            {t("tabs.rejected")} ({model.counts.rejected})
          </TabsTrigger>
          <TabsTrigger value="instructions">{t("tabs.instructions")}</TabsTrigger>
        </TabsList>
      </Tabs>

      {model.currentTab === "instructions" ? (
        <div className="space-y-6">
          <div className="elevation-raised border-border-subtle bg-bg-panel rounded-xl border p-6 shadow-sm">
            <h3 className="text-text-primary text-lg font-semibold">{t("instructions.title")}</h3>
            <p className="text-text-muted mt-1 text-sm">{t("instructions.description")}</p>

            <form
              action={async (fd) => {
                await savePaymentInstructionsAction(fd);
                setToastMessage(t("instructions.savedToast"));
                setTimeout(() => setToastMessage(null), 3000);
              }}
              className="mt-6 space-y-4"
            >
              <div className="space-y-2">
                <h4 className="text-text-primary font-medium">Mobile Money</h4>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="text-text-secondary text-xs">Network</label>
                    <input
                      name="network"
                      defaultValue={model.instructions.mobileMoney[0]?.network || "M-Pesa"}
                      className="bg-bg-input border-border-subtle w-full rounded-lg border p-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-text-secondary text-xs">Phone Number (+255)</label>
                    <input
                      name="phone"
                      defaultValue={model.instructions.mobileMoney[0]?.phone || ""}
                      placeholder="+255..."
                      className="bg-bg-input border-border-subtle w-full rounded-lg border p-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-text-secondary text-xs">Account Holder Name</label>
                    <input
                      name="accountName"
                      defaultValue={model.instructions.mobileMoney[0]?.accountName || ""}
                      className="bg-bg-input border-border-subtle w-full rounded-lg border p-2 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="border-border-subtle space-y-2 border-t pt-4">
                <h4 className="text-text-primary font-medium">Bank Transfer (Optional)</h4>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="text-text-secondary text-xs">Bank Name</label>
                    <input
                      name="bankName"
                      defaultValue={model.instructions.bankTransfer[0]?.bankName || ""}
                      className="bg-bg-input border-border-subtle w-full rounded-lg border p-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-text-secondary text-xs">
                      Account Number (6-20 digits)
                    </label>
                    <input
                      name="accountNumber"
                      defaultValue={model.instructions.bankTransfer[0]?.accountNumber || ""}
                      className="bg-bg-input border-border-subtle w-full rounded-lg border p-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-text-secondary text-xs">Account Name</label>
                    <input
                      name="bankAccountName"
                      defaultValue={model.instructions.bankTransfer[0]?.accountName || ""}
                      className="bg-bg-input border-border-subtle w-full rounded-lg border p-2 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button type="submit" className="bg-action-primary text-on-action-primary">
                  {t("instructions.saveButton")}
                </Button>
              </div>
            </form>
          </div>

          {!hasInstructions && (
            <EmptyState
              icon={<Wallet className="h-6 w-6" />}
              title={t("instructions.emptyTitle")}
              description={t("instructions.emptyDescription")}
            />
          )}
        </div>
      ) : (
        <>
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
                  router.push(`${routes.seller.payments()}?${params.toString()}`);
                }}
              />
            </div>
            <div className="flex items-center gap-3">
              <span className="text-text-muted text-sm">{t("sort.sortLabel")}:</span>
              <NativeSelect
                value={
                  searchParams.sort || (model.currentTab === "to_verify" ? "oldest" : "newest")
                }
                onChange={handleSortChange}
                aria-label="Sort payments"
              >
                <option value="oldest">{t("sort.oldest")}</option>
                <option value="newest">{t("sort.newest")}</option>
                <option value="highest-amount">{t("sort.highestAmount")}</option>
              </NativeSelect>
            </div>
          </div>

          <DataTable
            data={model.payments}
            columns={columns}
            keyExtractor={(item) => item.id}
            totalPages={model.totalPages}
            page={model.page}
            actions={(item) =>
              item.paymentStatus === "submitted" ? (
                <Button
                  size="sm"
                  className="bg-action-primary text-on-action-primary text-xs"
                  onClick={() => setSelectedPaymentForReview(item)}
                >
                  {t("actions.review")}
                </Button>
              ) : null
            }
          />
        </>
      )}

      {/* Review Payment Sheet (Shared) */}
      <Sheet
        open={!!selectedPaymentForReview}
        onOpenChange={(open) => !open && setSelectedPaymentForReview(null)}
      >
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          {selectedPaymentForReview && (
            <div className="flex flex-col gap-6 py-4">
              <SheetHeader>
                <SheetTitle>Review Payment: {selectedPaymentForReview.id}</SheetTitle>
                <SheetDescription>
                  Verify payment transaction details submitted by customer.
                </SheetDescription>
              </SheetHeader>

              <div className="bg-bg-steel space-y-2 rounded-lg p-4 text-sm">
                <p>
                  <strong>Order ID:</strong> {selectedPaymentForReview.id}
                </p>
                <p>
                  <strong>Expected Amount:</strong> {formatTzs(selectedPaymentForReview.amount)}
                </p>
                <p>
                  <strong>Payer Phone:</strong> {selectedPaymentForReview.payerPhone || "-"}
                </p>
                <p>
                  <strong>Network:</strong> {selectedPaymentForReview.network || "-"}
                </p>
                <p>
                  <strong>Reference:</strong> {selectedPaymentForReview.reference || "-"}
                </p>
              </div>

              <div className="bg-status-warning-bg text-status-warning-fg rounded-lg p-3 text-xs font-medium">
                A buyer&apos;s number or reference is not proof until you check your own
                mobile-money or bank history.
              </div>

              <div className="flex flex-col gap-3">
                <label className="text-sm font-semibold">
                  Rejection reason (required if rejecting)
                </label>
                <input
                  type="text"
                  className="bg-bg-input border-border-subtle rounded-lg border p-2 text-sm"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Reason (3-200 chars)..."
                />
              </div>

              <div className="flex gap-3 pt-4">
                <form
                  action={async (fd) => {
                    fd.set("orderId", selectedPaymentForReview.id);
                    fd.set("action", "confirm");
                    await verifyPaymentAction(fd);
                    setSelectedPaymentForReview(null);
                    router.refresh();
                  }}
                  className="flex-1"
                >
                  <Button
                    type="submit"
                    className="bg-status-success-fg text-on-action-primary w-full"
                  >
                    Confirm Payment
                  </Button>
                </form>

                <form
                  action={async (fd) => {
                    if (!rejectionReason || rejectionReason.length < 3) {
                      alert("Rejection reason is required (min 3 chars)");
                      return;
                    }
                    fd.set("orderId", selectedPaymentForReview.id);
                    fd.set("action", "reject");
                    fd.set("rejectionReason", rejectionReason);
                    await verifyPaymentAction(fd);
                    setSelectedPaymentForReview(null);
                    setRejectionReason("");
                    router.refresh();
                  }}
                  className="flex-1"
                >
                  <Button type="submit" variant="destructive" className="w-full">
                    Reject Payment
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
