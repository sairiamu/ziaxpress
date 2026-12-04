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
  const [images, setImages] = useState<ProductImage[]>(
    product?.thumbnail ? [{ id: "existing-1", previewUrl: product.thumbnail }] : []
  );

  // UI state
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorSummaryVisible, setErrorSummaryVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  const isDirty =
    title.trim() !== (product?.title || "") ||
    description.trim() !== (product?.description || "") ||
    category !== (product?.category || model.categories[0]?.id || "") ||
    brand.trim() !== (product?.brand || "") ||
    priceInput.trim() !== (product?.price ? product.price.toLocaleString("en-US") : "") ||
    quantityInput.trim() !== (product?.quantity !== undefined ? String(product.quantity) : "") ||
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

  useEffect(() => {
    return () => {
      images.forEach((img) => {
        if (img.file && img.previewUrl.startsWith("blob:")) {
          URL.revokeObjectURL(img.previewUrl);
        }
      });
    };
  }, [images]);

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const digitsOnly = val.replace(/[^0-9]/g, "");
    if (digitsOnly === "") {
      setPriceInput("");
    } else {
      const num = parseInt(digitsOnly, 10);
      setPriceInput(num.toLocaleString("en-US"));
    }
  };

  const handleFilesAdded = (fileList: FileList | File[]) => {
    const newImages: ProductImage[] = [];
    const incomingFiles = Array.from(fileList);

    if (images.length + incomingFiles.length > LIMITS.productImagesMax) {
      setErrors((prev) => ({
        ...prev,
        images: t("images.errors.maxFiles", { max: LIMITS.productImagesMax }),
      }));
      return;
    }

    for (const file of incomingFiles) {
      let fileError: string | undefined;
      const allowedTypes = LIMITS.allowedImageTypes as readonly string[];
      if (!allowedTypes.includes(file.type)) {
        fileError = t("images.errors.type");
      } else if (file.size > LIMITS.imageMaxSizeBytes) {
        fileError = t("images.errors.size");
      }

      newImages.push({
        id: `img-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        error: fileError,
      });
    }

    setImages((prev) => [...prev, ...newImages]);
    if (errors.images) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.images;
        return next;
      });
    }
  };

  const removeImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target && target.file && target.previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((img) => img.id !== id);
    });
  };

  const makeCover = (index: number) => {
    setImages((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      if (item) {
        copy.unshift(item);
      }
      return copy;
    });
  };

  const handleCopyLink = () => {
    if (!product) return;
    const url = `${window.location.origin}/p/product-${product.id}`;
    navigator.clipboard.writeText(url).then(() => {
      setToastMessage(t("listingInfo.linkCopied"));
      setTimeout(() => setToastMessage(null), 3000);
    });
  };

  const handleSaveDraft = async () => {
    setErrors({});
    setErrorSummaryVisible(false);

    const validationResult = productDraftSchema.safeParse({
      title,
      description,
      category,
      brand,
      price: priceInput,
      quantity: quantityInput,
    });

    if (!validationResult.success) {
      const fieldErrors: Record<string, string> = {};
      validationResult.error.issues.forEach((issue) => {
        if (issue.path[0]) {
          fieldErrors[issue.path[0].toString()] = issue.message;
        }
      });
      setErrors(fieldErrors);
      setErrorSummaryVisible(true);
      return;
    }

    startTransition(async () => {
      const parsedPrice = priceInput ? parseTzs(priceInput) : 0;
      const parsedQty = quantityInput ? parseInt(quantityInput, 10) : 0;

      await createProductStub({
        title,
        description,
        category,
        brand,
        price: parsedPrice,
        quantity: parsedQty,
        imageCount: images.length,
        isDraft: true,
      });

      setToastMessage(t("toast.successDraft"));
      setTimeout(() => {
        router.push(routes.seller.products());
      }, 500);
    });
  };

  const handlePublish = async () => {
    setErrors({});
    setErrorSummaryVisible(false);

    const validationResult = productPublishSchema.safeParse({
      title,
      description,
      category,
      brand,
      price: priceInput,
      quantity: quantityInput,
    });

    const fieldErrors: Record<string, string> = {};
    if (!validationResult.success) {
      validationResult.error.issues.forEach((issue) => {
        if (issue.path[0]) {
          fieldErrors[issue.path[0].toString()] = issue.message;
        }
      });
    }

    if (images.length === 0) {
      fieldErrors.images = t("errors.imageRequired");
    }

    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      setErrorSummaryVisible(true);
      return;
    }

    startTransition(async () => {
      const parsedPrice = parseTzs(priceInput);
      const parsedQty = parseInt(quantityInput, 10);

      if (isEdit && product) {
        await updateProductStubAction(product.id, {
          title,
          description,
          category,
          brand,
          price: parsedPrice,
          quantity: parsedQty,
          status: "published",
        });
        setToastMessage(t("toast.successUpdate"));
      } else {
        await createProductStub({
          title,
          description,
          category,
          brand,
          price: parsedPrice,
          quantity: parsedQty,
          imageCount: images.length,
          isDraft: false,
        });
        setToastMessage(t("toast.successPublish"));
      }

      setTimeout(() => {
        router.push(routes.seller.products());
      }, 500);
    });
  };

  const handleSaveChanges = async () => {
    setErrors({});
    setErrorSummaryVisible(false);

    const validationResult = productPublishSchema.safeParse({
      title,
      description,
      category,
      brand,
      price: priceInput,
      quantity: quantityInput,
    });

    const fieldErrors: Record<string, string> = {};
    if (!validationResult.success) {
      validationResult.error.issues.forEach((issue) => {
        if (issue.path[0]) {
          fieldErrors[issue.path[0].toString()] = issue.message;
        }
      });
    }

    if (images.length === 0) {
      fieldErrors.images = t("errors.imageRequired");
    }

    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      setErrorSummaryVisible(true);
      return;
    }

    startTransition(async () => {
      if (!product) return;
      const parsedPrice = parseTzs(priceInput);
      const parsedQty = parseInt(quantityInput, 10);

      await updateProductStubAction(product.id, {
        title,
        description,
        category,
        brand,
        price: parsedPrice,
        quantity: parsedQty,
      });

      setToastMessage(t("toast.successUpdate"));
      setTimeout(() => {
        router.push(routes.seller.products());
      }, 500);
    });
  };

  const handleRenew = async () => {
    if (!product) return;
    startTransition(async () => {
      await renewProductStubAction(product.id);
      setToastMessage(
        t("toast.successRenew", { defaultValue: "Product renewed successfully for 90 days!" })
      );
      setTimeout(() => {
        router.refresh();
      }, 300);
    });
  };

  const handleDelete = async () => {
    if (!product) return;
    startTransition(async () => {
      await deleteProductStubAction(product.id);
      setToastMessage(t("toast.successDelete"));
      setTimeout(() => {
        router.push(routes.seller.products());
      }, 500);
    });
  };

  const handleCancel = () => {
    if (isDirty) {
      setShowCancelModal(true);
    } else {
      router.push(routes.seller.products());
    }
  };

  const pageTitle = isEdit
    ? t("editTitle", { name: product?.title || "" })
    : isDuplicate
      ? t("duplicateTitle")
      : t("title");

  return (
    <div className="flex flex-col gap-6 pb-28">
      {toastMessage && (
        <div className="bg-status-success/15 text-status-success-fg border-status-success-fg/30 flex items-center gap-3 rounded-md border p-4 shadow-md">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span className="font-medium">{toastMessage}</span>
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader title={pageTitle} description={t("description")} />
        <Button variant="outline" onClick={handleCancel} className="self-start sm:self-auto">
          {t("backToProducts")}
        </Button>
      </div>

      {errorSummaryVisible && Object.keys(errors).length > 0 && (
        <div
          role="alert"
          className="bg-status-danger/15 text-status-danger-fg border-status-danger-fg/30 flex items-start gap-3 rounded-md border p-4 shadow-md"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="flex flex-col gap-1">
            <p className="font-semibold">{t("errors.summary")}</p>
            <ul className="list-disc space-y-1 pl-4 text-sm">
              {Object.entries(errors).map(([key, msg]) => (
                <li key={key}>{msg}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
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
                <div className="flex items-center justify-between">
                  <Label htmlFor="product-description" className="font-medium">
                    {t("basicInfo.descriptionLabel")}{" "}
                    <span className="text-status-danger-fg">*</span>
                  </Label>
                  <span className="text-text-muted text-xs">
                    {t("basicInfo.charCount", { count: description.length, max: 2000 })}
                  </span>
                </div>
                <textarea
                  id="product-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t("basicInfo.descriptionPlaceholder")}
                  maxLength={2000}
                  rows={5}
                  className={`bg-bg-input text-text-primary w-full rounded-md border p-3 text-sm shadow-sm transition-colors focus:ring-2 focus:outline-none ${
                    errors.description
                      ? "border-status-danger-fg ring-status-danger-fg ring-1"
                      : "border-border-strong focus:ring-focus-ring"
                  }`}
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby={errors.description ? "desc-error" : undefined}
                />
                {errors.description && (
                  <p id="desc-error" className="text-status-danger-fg text-xs">
                    {errors.description}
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
                  error={Boolean(errors.category)}
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={errors.category ? "cat-error" : undefined}
                >
                  <option value="">{t("basicInfo.categoryPlaceholder")}</option>
                  {model.categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </NativeSelect>
                {errors.category && (
                  <p id="cat-error" className="text-status-danger-fg text-xs">
                    {errors.category}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-brand" className="font-medium">
                  {t("basicInfo.brandLabel")}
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
                <p className="text-text-muted text-xs">{t("pricingStock.stockHint")}</p>
                {errors.quantity && (
                  <p id="qty-error" className="text-status-danger-fg text-xs">
                    {errors.quantity}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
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
                  className="gap-2"
                  onClick={() => setShowDeleteModal(true)}
                >
                  <Trash2 className="h-4 w-4" />
                  <span>{t("dangerZone.deleteButton")}</span>
                </Button>
              </CardContent>
            </Card>
          )}

          <Card variant="raised">
            <CardHeader>
              <CardTitle>{t("listing.title")}</CardTitle>
              <CardDescription>{t("listing.description")}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-text-muted text-sm leading-relaxed">
                {t("listing.infoText", { days: model.listingDurationDays })}
              </p>

              {!model.sellerApproved && (
                <div className="bg-status-warning/15 text-status-warning-fg border-status-warning-fg/30 flex items-start gap-2.5 rounded-md border p-3 text-xs leading-normal">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{t("listing.unapprovedNotice")}</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="bg-bg-panel/95 border-border fixed inset-x-0 bottom-0 z-20 border-t p-4 shadow-lg backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <Button type="button" variant="outline" onClick={handleCancel}>
            {t("actions.cancel")}
          </Button>
          <div className="flex items-center gap-3">
            {isEdit ? (
              <>
                <Button
                  type="button"
                  variant="primary"
                  disabled={isPending}
                  loading={isPending}
                  onClick={handleSaveChanges}
                >
                  {t("actions.saveChanges")}
                </Button>
              </>
            ) : (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={isPending}
                  loading={isPending}
                  onClick={handleSaveDraft}
                >
                  {t("actions.saveDraft")}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  disabled={isPending}
                  loading={isPending}
                  onClick={handlePublish}
                >
                  {model.sellerApproved ? t("actions.publish") : t("actions.submitForReview")}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      <Dialog open={showCancelModal} onOpenChange={setShowCancelModal}>
        <DialogContent>
          <DialogTitle>{t("confirmModal.title")}</DialogTitle>
          <DialogDescription>{t("confirmModal.description")}</DialogDescription>
          <div className="mt-6 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              ref={cancelBtnRef}
              autoFocus
              onClick={() => setShowCancelModal(false)}
            >
              {t("confirmModal.stay")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                setShowCancelModal(false);
                router.push(routes.seller.products());
              }}
            >
              {t("confirmModal.leave")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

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
            <Button
              type="button"
              variant="destructive"
              disabled={isPending}
              loading={isPending}
              onClick={handleDelete}
            >
              {t("deleteModal.confirm")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
