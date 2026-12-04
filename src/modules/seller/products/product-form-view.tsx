"use client";

import { useState, useRef, useEffect, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import { LIMITS } from "@/config/limits";
import { PageHeader } from "@/components/composites/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { NativeSelect } from "@/components/ui/native-select";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  Upload,
  X,
  Star,
  AlertCircle,
  CheckCircle2,
  Copy,
  Trash2,
  RefreshCw,
} from "@/components/icons";
import { productPublishSchema, productDraftSchema } from "@/features/products/schemas";
import {
  createProductStub,
  updateProductStubAction,
  deleteProductStubAction,
  renewProductStubAction,
} from "./actions";
import { parseTzs } from "@/lib/money";
import { type ProductFormModel } from "./repository";
import { PRODUCT_STATUS_BADGE } from "@/config/status-badges";
import { StockHistoryCard } from "./stock-history-card";
import { AdjustStockDialog } from "./adjust-stock-dialog";
import { ProductVariantsSection } from "./product-variants-section";
import { ProductOption, ProductVariant } from "@/dev/fixtures/seller/store";
import { calculateVariantTotals } from "./variants";

type Props = {
  model: ProductFormModel;
};

type ProductImage = {
  id: string;
  file?: File;
  previewUrl: string;
  error?: string;
};

export function ProductFormView({ model }: Props) {
  const t = useTranslations("sellerNewProduct");
  const tProducts = useTranslations("sellerProducts");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const isEdit = model.mode === "edit";
  const isDuplicate = model.mode === "duplicate";
  const product = model.product;

  // Form state
  const [title, setTitle] = useState(product?.title || "");
  const [description, setDescription] = useState(product?.description || "");
  const [category, setCategory] = useState(product?.category || model.categories[0]?.id || "");
  const [brand, setBrand] = useState(product?.brand || "");
  const [priceInput, setPriceInput] = useState(
    product?.price ? product.price.toLocaleString("en-US") : ""
  );
  const [quantityInput, setQuantityInput] = useState(
    product?.quantity !== undefined ? String(product.quantity) : ""
  );
  const [options, setOptions] = useState<ProductOption[]>(product?.options || []);
  const [variants, setVariants] = useState<ProductVariant[]>(product?.variants || []);

  const [images, setImages] = useState<ProductImage[]>(
    product?.thumbnail ? [{ id: "existing-1", previewUrl: product.thumbnail }] : []
  );

  // UI state
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorSummaryVisible, setErrorSummaryVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  const variantTotals = calculateVariantTotals(variants);
  const effectiveQuantity =
    variants.length > 0 ? variantTotals.totalStock : parseInt(quantityInput, 10) || 0;

  const isDirty =
    title.trim() !== (product?.title || "") ||
    description.trim() !== (product?.description || "") ||
    category !== (product?.category || model.categories[0]?.id || "") ||
    brand.trim() !== (product?.brand || "") ||
    priceInput.trim() !== (product?.price ? product.price.toLocaleString("en-US") : "") ||
    quantityInput.trim() !== (product?.quantity !== undefined ? String(product.quantity) : "") ||
    options.length !== (product?.options?.length || 0) ||
    variants.length !== (product?.variants?.length || 0) ||
    images.length !== (product?.thumbnail ? 1 : 0);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9]/g, "");
    if (!raw) {
      setPriceInput("");
      return;
    }
    const num = parseInt(raw, 10);
    setPriceInput(num.toLocaleString("en-US"));
  };

  const handleFilesAdded = (fileList: FileList) => {
    const newImgs: ProductImage[] = [];
    const maxAllowed = LIMITS.productImagesMax - images.length;
    const filesToProcess = Array.from(fileList).slice(0, maxAllowed);

    for (const file of filesToProcess) {
      if (
        !LIMITS.allowedImageTypes.includes(
          file.type as unknown as (typeof LIMITS.allowedImageTypes)[number]
        )
      ) {
        setToastMessage("Invalid image format. Allowed: JPEG, PNG, WebP.");
        continue;
      }
      if (file.size > LIMITS.imageMaxSizeBytes) {
        setToastMessage("Image size exceeds 5MB limit.");
        continue;
      }
      newImgs.push({
        id: `img-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    if (newImgs.length > 0) {
      setImages((prev) => [...prev, ...newImgs]);
    }
  };

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const makeCover = (idx: number) => {
    setImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      if (item) copy.unshift(item);
      return copy;
    });
  };

  const validate = (isDraft: boolean): boolean => {
    const errs: Record<string, string> = {};
    const cleanPrice = parseTzs(priceInput);

    const schema = isDraft ? productDraftSchema : productPublishSchema;
    const result = schema.safeParse({
      title,
      description,
      category,
      brand,
      price: cleanPrice,
      quantity: effectiveQuantity,
      imageCount: images.length,
    });

    if (!result.success) {
      for (const issue of result.error.issues) {
        const path = issue.path[0]?.toString() || "form";
        if (!errs[path]) {
          errs[path] = issue.message;
        }
      }
    }

    if (!isDraft && !model.sellerApproved) {
      errs.form = "Publishing is blocked until your store is approved by admin.";
    }

    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      setErrorSummaryVisible(true);
      return false;
    }
    setErrorSummaryVisible(false);
    return true;
  };

  const handleSaveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate(true)) return;

    startTransition(async () => {
      const cleanPrice = parseTzs(priceInput);

      if (isEdit && product) {
        await updateProductStubAction(product.id, {
          title,
          description,
          category,
          brand,
          price: cleanPrice,
          quantity: effectiveQuantity,
          status: "draft",
          options: options.length > 0 ? options : undefined,
          variants: variants.length > 0 ? variants : undefined,
        });
        setToastMessage(t("toast.successEdit", { defaultValue: "Draft updated successfully!" }));
      } else {
        await createProductStub({
          title,
          description,
          category,
          brand,
          price: cleanPrice,
          quantity: effectiveQuantity,
          imageCount: images.length,
          isDraft: true,
          options: options.length > 0 ? options : undefined,
          variants: variants.length > 0 ? variants : undefined,
        });
        setToastMessage(t("toast.successCreate", { defaultValue: "Draft created successfully!" }));
      }
      setTimeout(() => {
        router.push(routes.seller.products());
      }, 500);
    });
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate(false)) return;

    startTransition(async () => {
      const cleanPrice = parseTzs(priceInput);

      if (isEdit && product) {
        await updateProductStubAction(product.id, {
          title,
          description,
          category,
          brand,
          price: cleanPrice,
          quantity: effectiveQuantity,
          status: "published",
          options: options.length > 0 ? options : undefined,
          variants: variants.length > 0 ? variants : undefined,
        });
        setToastMessage(t("toast.successEdit", { defaultValue: "Product updated successfully!" }));
      } else {
        await createProductStub({
          title,
          description,
          category,
          brand,
          price: cleanPrice,
          quantity: effectiveQuantity,
          imageCount: images.length,
          isDraft: false,
          options: options.length > 0 ? options : undefined,
          variants: variants.length > 0 ? variants : undefined,
        });
        setToastMessage(
          t("toast.successCreate", { defaultValue: "Product published successfully!" })
        );
      }
      setTimeout(() => {
        router.push(routes.seller.products());
      }, 500);
    });
  };

  const handleDelete = async () => {
    if (!product) return;
    startTransition(async () => {
      await deleteProductStubAction(product.id);
      router.push(routes.seller.products());
    });
  };

  const handleRenew = async () => {
    if (!product) return;
    startTransition(async () => {
      await renewProductStubAction(product.id);
      setToastMessage(t("toast.successRenew", { defaultValue: "Product renewed for 90 days!" }));
      router.refresh();
    });
  };

  const handleCopyLink = () => {
    if (!product) return;
    const url = `${window.location.origin}/p/${product.slug}`;
    navigator.clipboard.writeText(url).then(() => {
      setToastMessage(t("toast.linkCopied", { defaultValue: "Public link copied to clipboard!" }));
    });
  };

  const headerTitle = isEdit
    ? t("titleEdit", { defaultValue: "Edit Product" })
    : isDuplicate
      ? t("titleDuplicate", { defaultValue: "Duplicate Product" })
      : t("titleCreate", { defaultValue: "Add Product" });

  return (
    <div className="flex flex-col gap-6 pb-12">
      <PageHeader title={headerTitle} description={t("description")} />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="bg-status-success/15 text-status-success-fg border-status-success-fg/30 flex items-center gap-3 rounded-md border p-3 text-sm font-medium shadow-sm"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {errorSummaryVisible && Object.keys(errors).length > 0 && (
        <div
          role="alert"
          aria-live="assertive"
          className="bg-status-danger-bg text-status-danger-fg border-status-danger-fg/30 flex items-start gap-3 rounded-md border p-4 text-sm font-medium shadow-sm"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="flex flex-col gap-1">
            <p className="font-bold">
              {t("errors.summaryTitle", { defaultValue: "Please fix the following errors:" })}
            </p>
            <ul className="list-disc pl-4 text-xs">
              {Object.entries(errors).map(([field, msg]) => (
                <li key={field}>{msg}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <form className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          {/* Basic Info Card */}
          <Card variant="raised">
            <CardHeader>
              <CardTitle>{t("basicInfo.title")}</CardTitle>
              <CardDescription>{t("basicInfo.description")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="product-title" className="font-medium">
                  {t("basicInfo.nameLabel")} <span className="text-status-danger-fg">*</span>
                </Label>
                <Input
                  id="product-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={t("basicInfo.namePlaceholder")}
                  maxLength={120}
                  error={Boolean(errors.title)}
                  aria-invalid={Boolean(errors.title)}
                  aria-describedby={errors.title ? "title-error" : undefined}
                />
                {errors.title && (
                  <p id="title-error" className="text-status-danger-fg text-xs">
                    {errors.title}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-category" className="font-medium">
                  {t("basicInfo.categoryLabel")} <span className="text-status-danger-fg">*</span>
                </Label>
                <NativeSelect
                  id="product-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  aria-label={t("basicInfo.categoryLabel")}
                >
                  {model.categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </NativeSelect>
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-description" className="font-medium">
                  {t("basicInfo.descLabel")}
                </Label>
                <textarea
                  id="product-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t("basicInfo.descPlaceholder")}
                  rows={4}
                  className="bg-bg-input border-border-strong text-text-primary focus:ring-focus-ring w-full rounded-md border p-3 text-sm focus:ring-2 focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-brand" className="font-medium">
                  {t("basicInfo.brandLabel")} <span className="text-status-danger-fg">*</span>
                </Label>
                <Input
                  id="product-brand"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder={t("basicInfo.brandPlaceholder")}
                  maxLength={100}
                />
              </div>
            </CardContent>
          </Card>

          {/* Pricing & Stock Card */}
          <Card variant="raised">
            <CardHeader>
              <CardTitle>{t("pricingStock.title")}</CardTitle>
              <CardDescription>{t("pricingStock.description")}</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="product-price" className="font-medium">
                  {t("pricingStock.priceLabel")} <span className="text-status-danger-fg">*</span>
                </Label>
                <Input
                  id="product-price"
                  type="text"
                  inputMode="numeric"
                  value={priceInput}
                  onChange={handlePriceChange}
                  placeholder={t("pricingStock.pricePlaceholder")}
                  leadingSlot={<span className="text-text-muted font-medium">TSh</span>}
                  error={Boolean(errors.price)}
                  aria-invalid={Boolean(errors.price)}
                  aria-describedby={errors.price ? "price-error" : undefined}
                />
                {errors.price && (
                  <p id="price-error" className="text-status-danger-fg text-xs">
                    {errors.price}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-quantity" className="font-medium">
                  {t("pricingStock.stockLabel")} <span className="text-status-danger-fg">*</span>
                </Label>
                {isEdit || variants.length > 0 ? (
                  <div className="flex items-center gap-2">
                    <Input
                      id="product-quantity"
                      type="number"
                      inputMode="numeric"
                      value={effectiveQuantity}
                      readOnly
                      disabled
                      className="bg-bg-steel/20 cursor-not-allowed"
                    />
                    {isEdit && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setAdjustModalOpen(true)}
                        className="shrink-0 text-xs"
                      >
                        {tProducts("actions.adjustStock", { defaultValue: "Adjust stock" })}
                      </Button>
                    )}
                  </div>
                ) : (
                  <Input
                    id="product-quantity"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={1}
                    value={quantityInput}
                    onChange={(e) => setQuantityInput(e.target.value)}
                    placeholder={t("pricingStock.stockPlaceholder")}
                    error={Boolean(errors.quantity)}
                    aria-invalid={Boolean(errors.quantity)}
                    aria-describedby={errors.quantity ? "qty-error" : undefined}
                  />
                )}
                <p className="text-text-muted text-xs">
                  {variants.length > 0
                    ? "Total stock is automatically summed from enabled variants."
                    : isEdit
                      ? "Stock is managed via audited adjustments."
                      : t("pricingStock.stockHint")}
                </p>
                {errors.quantity && (
                  <p id="qty-error" className="text-status-danger-fg text-xs">
                    {errors.quantity}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Options & Variants Section */}
          <ProductVariantsSection
            options={options}
            variants={variants}
            onChangeOptions={setOptions}
            onChangeVariants={setVariants}
            basePrice={parseTzs(priceInput)}
          />
        </div>

        <div className="flex flex-col gap-6">
          <Card variant="raised">
            <CardHeader>
              <CardTitle>{t("images.title")}</CardTitle>
              <CardDescription>
                {t("images.description", { max: LIMITS.productImagesMax })}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files) {
                    handleFilesAdded(e.dataTransfer.files);
                  }
                }}
                className="border-border-strong bg-bg-input flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition-colors"
              >
                <Upload className="text-text-muted mb-2 h-8 w-8" />
                <p className="text-text-primary mb-1 text-sm font-medium">
                  {t("images.dropzoneText")}
                </p>
                <p className="text-text-muted mb-3 text-xs">
                  {t("images.constraints", { max: LIMITS.productImagesMax })}
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    if (e.target.files) {
                      handleFilesAdded(e.target.files);
                    }
                  }}
                  className="hidden"
                  aria-label={t("images.dropzoneButton")}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {t("images.dropzoneButton")}
                </Button>
              </div>

              {errors.images && (
                <p className="text-status-danger-fg text-xs font-medium">{errors.images}</p>
              )}

              {images.length > 0 && (
                <div className="space-y-3" aria-label="Product image list">
                  {images.map((img, idx) => (
                    <div
                      key={img.id}
                      className="bg-bg-panel border-border flex items-center justify-between gap-3 rounded-md border p-2 shadow-sm"
                    >
                      <div className="flex items-center gap-3 truncate">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img.previewUrl}
                          alt={`Preview ${idx + 1}`}
                          className="h-12 w-12 shrink-0 rounded object-cover"
                        />
                        <div className="truncate">
                          <p className="text-text-primary truncate text-xs font-medium">
                            {img.file?.name || "Product image"}
                          </p>
                          {idx === 0 && (
                            <span className="bg-action-primary text-on-action-primary inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-bold">
                              <Star className="h-3 w-3 fill-current" /> {t("images.coverBadge")}
                            </span>
                          )}
                          {img.error && (
                            <p className="text-status-danger-fg text-xs">{img.error}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        {idx !== 0 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs"
                            onClick={() => makeCover(idx)}
                          >
                            {t("images.makeCover")}
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="text-status-danger-fg hover:bg-status-danger/15 h-7 w-7"
                          onClick={() => removeImage(img.id)}
                          aria-label={t("images.remove")}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {isEdit && product && (
            <Card variant="raised">
              <CardHeader>
                <CardTitle>{t("listingInfo.title")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-text-muted text-sm">
                    {t("listingInfo.status", { status: "" })}
                  </span>
                  <Badge
                    variant={
                      PRODUCT_STATUS_BADGE[product.status as keyof typeof PRODUCT_STATUS_BADGE] ||
                      "neutral"
                    }
                  >
                    {product.status}
                  </Badge>
                </div>

                {product.expiresAt && (
                  <div className="flex flex-col gap-1 text-sm">
                    <span className="text-text-muted">
                      {product.isExpired ? (
                        <Badge variant="danger">{t("listingInfo.expired")}</Badge>
                      ) : product.daysLeft !== null && product.daysLeft <= 7 ? (
                        <span className="text-status-warning-fg font-semibold">
                          {t("listingInfo.expiresIn", { days: product.daysLeft ?? 0 })}
                        </span>
                      ) : (
                        t("listingInfo.expiresIn", { days: product.daysLeft ?? 0 })
                      )}
                    </span>
                  </div>
                )}

                <div className="flex flex-col gap-2 pt-2">
                  {(product.isExpired || (product.daysLeft !== null && product.daysLeft <= 7)) && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      onClick={handleRenew}
                      disabled={isPending}
                    >
                      <RefreshCw className="h-4 w-4" />
                      <span>{t("listingInfo.renew")}</span>
                    </Button>
                  )}

                  {product.isPublic && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      onClick={handleCopyLink}
                    >
                      <Copy className="h-4 w-4" />
                      <span>{t("listingInfo.copyLink")}</span>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {isEdit && (
            <Card variant="raised" className="border-status-danger-fg/30">
              <CardHeader>
                <CardTitle className="text-status-danger-fg text-base">
                  {t("dangerZone.title")}
                </CardTitle>
                <CardDescription>{t("dangerZone.description")}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => setShowDeleteModal(true)}
                  className="w-full"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  {t("dangerZone.deleteButton")}
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Action buttons footer */}
          <div className="flex flex-col gap-3">
            <Button
              type="button"
              onClick={handlePublish}
              disabled={isPending}
              className="bg-action-primary text-on-action-primary w-full"
            >
              {isPending ? t("actions.saving") : t("actions.savePublish")}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleSaveDraft}
              disabled={isPending}
              className="w-full"
            >
              {t("actions.saveDraft")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                if (isDirty) setShowCancelModal(true);
                else router.push(routes.seller.products());
              }}
              className="w-full"
            >
              {t("actions.cancel")}
            </Button>
          </div>
        </div>
      </form>

      {/* Stock Movement History Card for Edit Mode */}
      {isEdit && model.movements && (
        <div className="mt-4">
          <StockHistoryCard movements={model.movements} />
        </div>
      )}

      {/* Adjust Stock Dialog */}
      {isEdit && product && (
        <AdjustStockDialog
          productId={product.id}
          productTitle={product.title}
          currentQuantity={effectiveQuantity}
          variants={variants}
          open={adjustModalOpen}
          onOpenChange={setAdjustModalOpen}
          onSuccess={() => {
            setToastMessage("Stock adjusted successfully!");
            router.refresh();
          }}
        />
      )}

      {/* Cancel Confirmation Modal */}
      <Dialog open={showCancelModal} onOpenChange={setShowCancelModal}>
        <DialogContent>
          <DialogTitle>{t("cancelModal.title")}</DialogTitle>
          <DialogDescription>{t("cancelModal.description")}</DialogDescription>
          <div className="mt-6 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              ref={cancelBtnRef}
              autoFocus
              onClick={() => setShowCancelModal(false)}
            >
              {t("cancelModal.continueEditing")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => router.push(routes.seller.products())}
            >
              {t("cancelModal.discard")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent>
          <DialogTitle>{t("deleteModal.title")}</DialogTitle>
          <DialogDescription>
            {t("deleteModal.description", { name: product?.title || "" })}
          </DialogDescription>
          <div className="mt-6 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              autoFocus
              onClick={() => setShowDeleteModal(false)}
            >
              {t("deleteModal.cancel")}
            </Button>
            <Button type="button" variant="destructive" onClick={handleDelete}>
              {t("deleteModal.confirm")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
