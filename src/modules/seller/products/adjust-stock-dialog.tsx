"use client";

import * as React from "react";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { ProductVariant } from "@/dev/fixtures/seller/store";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { adjustStockAction } from "./actions";

type AdjustStockDialogProps = {
  productId: string;
  productTitle: string;
  currentQuantity: number;
  variants?: ProductVariant[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
};

export function AdjustStockDialog({
  productId,
  productTitle,
  currentQuantity,
  variants = [],
  open,
  onOpenChange,
  onSuccess,
}: AdjustStockDialogProps) {
  const t = useTranslations("sellerProducts");
  const router = useRouter();

  const [selectedVariantId, setSelectedVariantId] = useState<string>(variants[0]?.id || "");
  const [mode, setMode] = useState<"add" | "remove" | "set">("add");
  const [qtyInput, setQtyInput] = useState<string>("1");
  const [reason, setReason] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedVariant = variants.find((v) => v.id === selectedVariantId);
  const activeCurrentStock = selectedVariant ? selectedVariant.quantity : currentQuantity;

  const parsedQty = parseInt(qtyInput, 10);
  const isValidNumber = !isNaN(parsedQty) && parsedQty >= 0;

  let resultingStock = activeCurrentStock;
  if (isValidNumber) {
    if (mode === "add") resultingStock = activeCurrentStock + parsedQty;
    else if (mode === "remove") resultingStock = activeCurrentStock - parsedQty;
    else if (mode === "set") resultingStock = parsedQty;
  }

  const isBelowZero = resultingStock < 0;
  const isInvalid = !isValidNumber || (mode !== "set" && parsedQty <= 0) || isBelowZero || loading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isInvalid) return;

    setLoading(true);
    setError(null);

    const res = await adjustStockAction({
      productId,
      quantity: parsedQty,
      mode,
      reason,
      variantId: selectedVariantId || undefined,
    });

    setLoading(false);
    if (!res.success) {
      setError(res.error || "Failed to adjust stock");
      return;
    }

    onOpenChange(false);
    setQtyInput("1");
    setReason("");
    if (onSuccess) onSuccess();
    router.refresh();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <div className="mb-4 flex flex-col gap-1">
          <DialogTitle>{t("adjustModal.title", { title: productTitle })}</DialogTitle>
          <DialogDescription>
            {selectedVariant
              ? `Variant: ${selectedVariant.label} (Current stock: ${activeCurrentStock})`
              : t("adjustModal.current", { count: currentQuantity })}
          </DialogDescription>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 py-2">
          {error && (
            <div className="bg-status-danger-bg text-status-danger-fg rounded-md p-3 text-sm">
              {error}
            </div>
          )}

          {variants.length > 0 && (
            <div className="space-y-1.5">
              <Label htmlFor="adjust-variant" className="text-xs font-semibold uppercase">
                Select Variant
              </Label>
              <NativeSelect
                id="adjust-variant"
                value={selectedVariantId}
                onChange={(e) => setSelectedVariantId(e.target.value)}
              >
                {variants.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label} (Stock: {v.quantity})
                  </option>
                ))}
              </NativeSelect>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="adjust-mode" className="text-xs font-semibold uppercase">
              {t("adjustModal.modeLabel")}
            </Label>
            <NativeSelect
              id="adjust-mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as "add" | "remove" | "set")}
            >
              <option value="add">{t("adjustModal.modeAdd")}</option>
              <option value="remove">{t("adjustModal.modeRemove")}</option>
              <option value="set">{t("adjustModal.modeSet")}</option>
            </NativeSelect>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="adjust-qty" className="text-xs font-semibold uppercase">
              {t("adjustModal.quantityLabel")}
            </Label>
            <Input
              id="adjust-qty"
              type="number"
              inputMode="numeric"
              min={mode === "set" ? 0 : 1}
              step={1}
              value={qtyInput}
              onChange={(e) => setQtyInput(e.target.value)}
              placeholder="0"
              error={isBelowZero}
            />
            {isBelowZero && (
              <p className="text-status-danger-fg text-xs">{t("adjustModal.errorBelowZero")}</p>
            )}
          </div>

          {/* Preview line */}
          <div className="bg-bg-steel/30 border-border-subtle flex items-center justify-between rounded-md border px-3 py-2 text-sm font-medium">
            <span className="text-text-muted">Preview:</span>
            <span className="text-text-primary">
              Current {activeCurrentStock} &rarr; New {isBelowZero ? 0 : resultingStock}
            </span>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="adjust-reason" className="text-xs font-semibold uppercase">
              {t("adjustModal.reasonLabel")}
            </Label>
            <Input
              id="adjust-reason"
              maxLength={140}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Restock from supplier"
            />
          </div>

          <div className="mt-4 flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("adjustModal.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={isInvalid}
              className="bg-action-primary text-on-action-primary"
            >
              {loading ? "Saving..." : t("adjustModal.submit")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
