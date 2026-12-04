"use client";

import * as React from "react";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import { ProductsViewModel, ProductRowViewModel } from "./view-models";
import { ProductVariant } from "@/dev/fixtures/seller/store";
import { PageHeader } from "@/components/composites/page-header";
import { SearchBar } from "@/components/composites/search-bar";
import { DataTable, type Column } from "@/components/composites/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { NativeSelect } from "@/components/ui/native-select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Copy } from "@/components/icons";
import {
  publishProductAction,
  unpublishProductAction,
  deleteProductStubAction,
  renewProductStubAction,
} from "./actions";
import { PRODUCT_STATUS_BADGE } from "@/config/status-badges";
import { StockAlertsBanner } from "./stock-alerts-banner";
import { AdjustStockDialog } from "./adjust-stock-dialog";

type ProductsViewProps = {
  model: ProductsViewModel;
  searchParams: { tab?: string; q?: string; sort?: string; page?: string };
};

export function ProductsView({ model, searchParams }: ProductsViewProps) {
  const t = useTranslations("sellerProducts");
  const router = useRouter();
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const [deleteProductId, setDeleteProductId] = React.useState<string | null>(null);
  const [deleteProductName, setDeleteProductName] = React.useState<string>("");

  const [adjustModalProduct, setAdjustModalProduct] = useState<{
    id: string;
    title: string;
    quantity: number;
    variants?: ProductVariant[];
  } | null>(null);

  const lowStockCount = model.counts.lowStock;
  const outOfStockCount = model.counts.empty;

  const handleCopyLink = (slug: string) => {
    const url = `${window.location.origin}/p/${slug}`;
    navigator.clipboard.writeText(url).then(() => {
      setToastMessage(t("linkCopiedToast"));
      setTimeout(() => setToastMessage(null), 3000);
    });
  };

  const handleTabChange = (val: string) => {
    const params = new URLSearchParams();
    if (val !== "all") params.set("tab", val);
    if (searchParams.q) params.set("q", searchParams.q);
    if (searchParams.sort) params.set("sort", searchParams.sort);
    router.push(`${routes.seller.products()}?${params.toString()}`);
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const params = new URLSearchParams();
    if (searchParams.tab) params.set("tab", searchParams.tab);
    if (searchParams.q) params.set("q", searchParams.q);
    params.set("sort", e.target.value);
    router.push(`${routes.seller.products()}?${params.toString()}`);
  };

  const columns: Column<ProductRowViewModel>[] = [
    {
      id: "name",
      header: t("columns.name"),
      cell: (item) => (
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.thumbnail}
            alt=""
            className="bg-bg-steel h-10 w-10 shrink-0 rounded object-cover"
          />
          <div className="flex flex-col">
            <span className="text-text-primary font-medium">{item.title}</span>
            <span className="text-text-muted text-xs">
              {item.brand}{" "}
              {item.status === "draft" && (
                <Badge variant="neutral" className="ml-1 text-xs">
                  Draft
                </Badge>
              )}
            </span>
          </div>
        </div>
      ),
      priority: "primary",
      mobileLabel: t("columns.name"),
    },
    {
      id: "qty",
      header: t("columns.qty"),
      cell: (item) => {
        const isOut = item.quantity === 0;
        const isLow = item.quantity > 0 && item.quantity <= 5;
        return (
          <div className="flex flex-wrap items-center gap-2">
            <span className={isOut ? "text-status-danger-fg font-bold" : ""}>{item.quantity}</span>
            {item.variantsCount > 0 && (
              <span className="text-text-muted text-xs">
                • {item.variantsCount} {item.variantsCount === 1 ? "variant" : "variants"}
              </span>
            )}
            {isOut && <Badge variant="solid-danger">{t("badges.outOfStock")}</Badge>}
            {isLow && <Badge variant="warning">{t("badges.lowStock")}</Badge>}
          </div>
        );
      },
      priority: "secondary",
      mobileLabel: t("columns.qty"),
    },
    {
      id: "expires",
      header: t("columns.expires"),
      cell: (item) => {
        if (!item.expiresAt)
          return <span className="text-text-muted text-xs">{t("noExpiry")}</span>;
        if (item.isExpired) {
          return <Badge variant="danger">{t("expired")}</Badge>;
        }
        return (
          <span
            className={
              item.isExpiringSoon ? "text-status-warning-fg font-semibold" : "text-text-primary"
            }
          >
            {item.daysLeft !== null ? t("daysLeft", { days: item.daysLeft }) : item.expiresAt}
          </span>
        );
      },
      priority: "secondary",
      mobileLabel: t("columns.expires"),
    },
    {
      id: "url",
      header: t("columns.url"),
      cell: (item) =>
        item.isPublic ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleCopyLink(item.slug)}
            className="text-text-muted hover:text-text-primary h-8 gap-1.5 text-xs"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>Copy link</span>
          </Button>
        ) : null,
      priority: "secondary",
      mobileLabel: t("columns.url"),
    },
    {
      id: "status",
      header: t("columns.status"),
      cell: (item) => (
        <Badge variant={PRODUCT_STATUS_BADGE[item.status] || "neutral"}>{item.status}</Badge>
      ),
      align: "center",
      priority: "primary",
      mobileLabel: t("columns.status"),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <Button asChild className="bg-action-primary text-on-action-primary">
            <Link href={routes.seller.productsNew()}>{t("addProduct")}</Link>
          </Button>
        }
      />

      <StockAlertsBanner lowStockCount={lowStockCount} outOfStockCount={outOfStockCount} />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="bg-status-success/15 text-status-success-fg border-status-success-fg/30 flex items-center gap-3 rounded-md border p-3 text-sm font-medium shadow-sm"
        >
          {toastMessage}
        </div>
      )}

      {/* Tabs */}
      <Tabs defaultValue={model.currentTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="bg-bg-steel flex overflow-x-auto p-1">
          <TabsTrigger value="all">
            {t("tabs.all")} ({model.counts.all})
          </TabsTrigger>
          <TabsTrigger value="drafts">
            {t("tabs.drafts")} ({model.counts.drafts})
          </TabsTrigger>
          <TabsTrigger value="empty">
            {t("tabs.empty")} ({model.counts.empty})
          </TabsTrigger>
          <TabsTrigger value="low">
            {t("tabs.low")} ({model.counts.lowStock})
          </TabsTrigger>
          <TabsTrigger value="expired">
            {t("tabs.expired")} ({model.counts.expired})
          </TabsTrigger>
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
              router.push(`${routes.seller.products()}?${params.toString()}`);
            }}
          />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-text-muted text-sm">{t("sort.newest").split(" ")[0]}:</span>
          <NativeSelect
            value={searchParams.sort || "newest"}
            onChange={handleSortChange}
            aria-label="Sort products"
          >
            <option value="newest">{t("sort.newest")}</option>
            <option value="qty-asc">{t("sort.qtyAsc")}</option>
            <option value="qty-desc">{t("sort.qtyDesc")}</option>
            <option value="expiring">{t("sort.expiringSoon")}</option>
          </NativeSelect>
        </div>
      </div>

      <DataTable
        data={model.products}
        columns={columns}
        keyExtractor={(item) => item.id}
        totalPages={model.totalPages}
        page={model.page}
        actions={(item) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                aria-label="Product actions"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem asChild>
                <Link href={`${routes.seller.products()}/${item.id}/edit`}>
                  {t("actions.edit")}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() =>
                  setAdjustModalProduct({
                    id: item.id,
                    title: item.title,
                    quantity: item.quantity,
                    variants: item.variants,
                  })
                }
              >
                {t("actions.adjustStock")}
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`${routes.seller.products()}/new?from=${item.id}`}>
                  {t("actions.duplicate")}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={!item.isPublic}
                asChild={item.isPublic}
                onClick={() => {
                  if (item.isPublic) window.open(`/p/${item.slug}`, "_blank");
                }}
              >
                <span>{t("actions.viewPage")}</span>
              </DropdownMenuItem>
              {item.isPublic && (
                <DropdownMenuItem onClick={() => handleCopyLink(item.slug)}>
                  {t("actions.copyLink")}
                </DropdownMenuItem>
              )}
              {(item.isExpired || (item.daysLeft !== null && item.daysLeft <= 7)) && (
                <DropdownMenuItem
                  onClick={async () => {
                    await renewProductStubAction(item.id);
                    setToastMessage(
                      t("toast.successRenew", {
                        defaultValue: "Product renewed successfully for 90 days!",
                      })
                    );
                    router.refresh();
                  }}
                >
                  {t("actions.renew")}
                </DropdownMenuItem>
              )}
              {item.status === "published" ? (
                <DropdownMenuItem
                  onClick={async () => {
                    const fd = new FormData();
                    fd.set("productId", item.id);
                    await unpublishProductAction(fd);
                    router.refresh();
                  }}
                >
                  {t("actions.unpublish")}
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  onClick={async () => {
                    if (model.sellerStatus !== "approved") {
                      alert(t("blockedPublish"));
                      return;
                    }
                    const fd = new FormData();
                    fd.set("productId", item.id);
                    await publishProductAction(fd);
                    router.refresh();
                  }}
                >
                  {t("actions.publish")}
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                className="text-status-danger-fg focus:text-status-danger-fg"
                onClick={() => {
                  setDeleteProductId(item.id);
                  setDeleteProductName(item.title);
                }}
              >
                {t("actions.delete")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      />

      {/* Adjust Stock Dialog */}
      {adjustModalProduct && (
        <AdjustStockDialog
          productId={adjustModalProduct.id}
          productTitle={adjustModalProduct.title}
          currentQuantity={adjustModalProduct.quantity}
          variants={adjustModalProduct.variants}
          open={Boolean(adjustModalProduct)}
          onOpenChange={(open) => !open && setAdjustModalProduct(null)}
          onSuccess={() => setToastMessage("Stock adjusted successfully!")}
        />
      )}

      {/* Delete Confirmation Modal */}
      <Dialog
        open={Boolean(deleteProductId)}
        onOpenChange={(open) => !open && setDeleteProductId(null)}
      >
        <DialogContent>
          <DialogTitle>{t("deleteModal.title")}</DialogTitle>
          <DialogDescription>
            {t("deleteModal.description", { name: deleteProductName })}
          </DialogDescription>
          <div className="mt-6 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              autoFocus
              onClick={() => setDeleteProductId(null)}
            >
              {t("deleteModal.cancel")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={async () => {
                if (deleteProductId) {
                  await deleteProductStubAction(deleteProductId);
                  setDeleteProductId(null);
                  setToastMessage(t("toast.successDelete"));
                  router.refresh();
                }
              }}
            >
              {t("deleteModal.confirm")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
