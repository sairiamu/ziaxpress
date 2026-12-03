"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { ShippingViewModel, DeliveryOptionViewModel } from "./view-models";
import { PageHeader } from "@/components/composites/page-header";
import { EmptyState } from "@/components/composites/empty-state";
import { DataTable, type Column } from "@/components/composites/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { formatTzs } from "@/lib/money";
import { Plus, Trash2 } from "@/components/icons";
import { toggleDeliveryAction, deleteDeliveryAction, addDeliveryOptionAction } from "./actions";

type ShippingViewProps = {
  model: ShippingViewModel;
};

export function ShippingView({ model }: ShippingViewProps) {
  const t = useTranslations("sellerShipping");
  const router = useRouter();
  const [addSheetOpen, setAddSheetOpen] = React.useState(false);
  const [selectedPlaces, setSelectedPlaces] = React.useState<string[]>([]);
  const [formError, setFormError] = React.useState<string | null>(null);

  const handleToggle = async (optionId: string) => {
    const fd = new FormData();
    fd.set("optionId", optionId);
    await toggleDeliveryAction(fd);
    router.refresh();
  };

  const handleDelete = async (optionId: string) => {
    if (confirm("Are you sure you want to delete this delivery option?")) {
      const fd = new FormData();
      fd.set("optionId", optionId);
      await deleteDeliveryAction(fd);
      router.refresh();
    }
  };

  const columns: Column<DeliveryOptionViewModel>[] = [
    {
      id: "name",
      header: t("columns.name"),
      cell: (item) => <span className="font-semibold">{item.name}</span>,
      priority: "primary",
      mobileLabel: t("columns.name"),
    },
    {
      id: "contact",
      header: t("columns.contact"),
      cell: (item) => item.contactPhone || <span className="text-text-muted">-</span>,
      priority: "secondary",
      mobileLabel: t("columns.contact"),
    },
    {
      id: "places",
      header: t("columns.places"),
      cell: (item) => {
        const firstThree = item.places.slice(0, 3);
        const rest = item.places.length - 3;
        return (
          <div className="flex flex-wrap gap-1">
            {firstThree.map((p, i) => (
              <Badge key={i} variant="neutral" className="text-xs">
                {p}
              </Badge>
            ))}
            {rest > 0 && <span className="text-text-muted text-xs">+{rest} more</span>}
          </div>
        );
      },
      priority: "primary",
      mobileLabel: t("columns.places"),
    },
    {
      id: "price",
      header: t("columns.price"),
      cell: (item) => (item.price === 0 ? t("free") : formatTzs(item.price)),
      align: "right",
      priority: "primary",
      mobileLabel: t("columns.price"),
    },
    {
      id: "status",
      header: t("columns.status"),
      cell: (item) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleToggle(item.id)}
          className={
            item.active
              ? "bg-status-success-bg text-status-success-fg text-xs"
              : "bg-bg-steel text-text-muted text-xs"
          }
        >
          {item.active ? t("active") : t("inactive")}
        </Button>
      ),
      align: "center",
      priority: "primary",
      mobileLabel: t("columns.status"),
    },
  ];

  if (model.options.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title={t("title")}
          description={t("description")}
          actions={
            <Button
              onClick={() => setAddSheetOpen(true)}
              className="bg-action-primary text-on-action-primary"
            >
              <Plus className="mr-2 h-4 w-4" />
              {t("addOption")}
            </Button>
          }
        />
        <EmptyState
          title={t("emptyState.title")}
          description={t("emptyState.description")}
          action={
            <Button
              onClick={() => setAddSheetOpen(true)}
              className="bg-action-primary text-on-action-primary"
            >
              {t("emptyState.cta")}
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t("title")}
        description={t("description")}
        actions={
          <Button
            onClick={() => setAddSheetOpen(true)}
            className="bg-action-primary text-on-action-primary"
          >
            <Plus className="mr-2 h-4 w-4" />
            {t("addOption")}
          </Button>
        }
      />

      {/* Summary strip */}
      <div className="bg-bg-steel border-border-subtle grid grid-cols-1 gap-4 rounded-xl border p-4 sm:grid-cols-3">
        <div className="text-sm">
          <span className="text-text-muted">Total options:</span>{" "}
          <span className="font-bold">{model.summary.totalOptions}</span>
        </div>
        <div className="text-sm">
          <span className="text-text-muted">Active options:</span>{" "}
          <span className="text-status-success-fg font-bold">{model.summary.activeOptions}</span>
        </div>
        <div className="text-sm">
          <span className="text-text-muted">Regions covered:</span>{" "}
          <span className="font-bold">{model.summary.regionsCovered}</span>
        </div>
      </div>

      <DataTable
        data={model.options}
        columns={columns}
        keyExtractor={(item) => item.id}
        actions={(item) => (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDelete(item.id)}
            className="text-status-danger-fg hover:bg-status-danger-bg h-8 w-8 p-0"
            aria-label="Delete delivery option"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      />

      {/* Add Delivery Option Sheet */}
      <Sheet open={addSheetOpen} onOpenChange={setAddSheetOpen}>
        <SheetContent className="overflow-y-auto sm:max-w-lg">
          <SheetHeader className="mb-4">
            <SheetTitle>{t("sheet.addTitle")}</SheetTitle>
            <SheetDescription>
              Configure a new delivery zone and price for your buyers.
            </SheetDescription>
          </SheetHeader>

          {formError && (
            <div className="bg-status-danger-bg text-status-danger-fg mb-4 rounded-lg p-3 text-sm font-medium">
              {formError}
            </div>
          )}

          <form
            action={async (fd) => {
              fd.set("places", JSON.stringify(selectedPlaces));
              const res = await addDeliveryOptionAction(fd);
              if (!res.success) {
                setFormError(res.error || "Failed");
              } else {
                setFormError(null);
                setSelectedPlaces([]);
                setAddSheetOpen(false);
                router.refresh();
              }
            }}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold">{t("sheet.nameLabel")}</label>
              <input
                type="text"
                name="name"
                required
                maxLength={60}
                placeholder={t("sheet.namePlaceholder")}
                className="bg-bg-input border-border-subtle rounded-lg border p-2.5 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold">{t("sheet.phoneLabel")}</label>
              <input
                type="tel"
                name="contactPhone"
                placeholder={t("sheet.phonePlaceholder")}
                className="bg-bg-input border-border-subtle rounded-lg border p-2.5 text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold">{t("sheet.placesLabel")}</label>
              <div className="border-border-subtle bg-bg-steel flex max-h-48 flex-col gap-2 overflow-y-auto rounded-lg border p-3">
                {model.regions.map((region) => {
                  const isChecked = selectedPlaces.includes(region);
                  return (
                    <label key={region} className="flex cursor-pointer items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedPlaces([...selectedPlaces, region]);
                          } else {
                            setSelectedPlaces(selectedPlaces.filter((p) => p !== region));
                          }
                        }}
                        className="border-border-subtle rounded"
                      />
                      <span>{region}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold">{t("sheet.priceLabel")}</label>
              <input
                type="number"
                name="price"
                required
                min={0}
                defaultValue={5000}
                className="bg-bg-input border-border-subtle rounded-lg border p-2.5 text-sm"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                name="active"
                value="true"
                defaultChecked
                id="active-toggle"
                className="border-border-subtle rounded"
              />
              <label htmlFor="active-toggle" className="cursor-pointer text-sm font-medium">
                {t("sheet.activeLabel")}
              </label>
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" className="bg-action-primary text-on-action-primary flex-1">
                {t("sheet.save")}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddSheetOpen(false)}
                className="flex-1"
              >
                {t("sheet.cancel")}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  );
}
