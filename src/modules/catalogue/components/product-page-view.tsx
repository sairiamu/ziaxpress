"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ProductCard } from "@/components/composites/product-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { QuantityStepper } from "./quantity-stepper";
import { OptionPicker } from "./option-picker";
import { whatsappUrl, telUrl, smsUrl } from "@/lib/contact";
import { formatTzs } from "@/lib/money";
import {
  resolveVariant,
  priceRange,
  isSoldOut,
  maxQuantity,
  isOptionValueAvailable,
} from "../variants";
import { ProductPageVM, ProductCardVM } from "../view-models";
import {
  Phone,
  MessageSquare,
  Share2,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
} from "@/components/icons";

export type ProductPageViewProps = {
  product: ProductPageVM;
};

export function ProductPageView({ product }: ProductPageViewProps) {
  const tProd = useTranslations("product");

  // State for variants
  const [selectedOptions, setSelectedOptions] = React.useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const group of product.optionGroups) {
      if (group.values[0]) {
        initial[group.id] = group.values[0]!.id;
      }
    }
    return initial;
  });

  const [quantity, setQuantity] = React.useState(1);
  const [activeImageIndex, setActiveImageIndex] = React.useState(0);
  const [lightboxOpen, setLightboxOpen] = React.useState(false);
  const [descriptionExpanded, setDescriptionExpanded] = React.useState(false);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  const currentVariant = resolveVariant(product.variants, selectedOptions);
  const soldOut =
    isSoldOut(product.variants) || (currentVariant ? currentVariant.stock === 0 : false);
  const range = priceRange(product.variants);

  const displayPrice = currentVariant ? currentVariant.priceTzs : range.min;
  const isPriceFrom = !currentVariant && range.min !== range.max;
  const maxStock = currentVariant ? maxQuantity(currentVariant.stock) : 10;
  const canAction = currentVariant && currentVariant.stock > 0;

  // Contact links
  const waLink = product.store.whatsappPhone
    ? whatsappUrl(
        product.store.whatsappPhone,
        `Hello, I am interested in ${product.title} (TZS ${formatTzs(displayPrice)}): https://ziaxpress.com/p/${product.slug}`
      )
    : null;
  const telLink = product.store.callPhone ? telUrl(product.store.callPhone) : null;
  const smsLink = product.store.callPhone
    ? smsUrl(product.store.callPhone, `Inquiry regarding ${product.title}`)
    : null;

  const handleShare = async () => {
    const url =
      typeof window !== "undefined"
        ? window.location.href
        : `https://ziaxpress.com/p/${product.slug}`;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: product.title,
          text: `Check out ${product.title} on ZiaXpress`,
          url,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      setToastMessage(tProd("linkCopied"));
      setTimeout(() => setToastMessage(null), 3000);
    }
  };

  const handleStubAction = (actionName: string) => {
    setToastMessage(`${actionName}: Cart arrives in Phase 6`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const images =
    product.images.length > 0 ? product.images : [{ id: "default", alt: product.title }];
  const mainImage = images[activeImageIndex] || images[0]!;

  return (
    <div className="space-y-12 pb-28 lg:pb-16">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="bg-bg-steel text-text-on-steel fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full px-4 py-2 text-xs font-bold shadow-lg sm:bottom-8">
          {toastMessage}
        </div>
      )}

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-text-muted flex items-center gap-2 text-xs">
        <Link href="/" className="hover:underline">
          Home
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href={`/?category=${product.categorySlug}`} className="hover:underline">
          {product.categoryName}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-text-primary truncate font-medium">{product.title}</span>
      </nav>

      {/* DESKTOP 2-COLUMN LAYOUT & MOBILE 1-COLUMN */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* LEFT COLUMN: GALLERY (~55% / 7 cols on lg) */}
        <div className="space-y-4 lg:col-span-7">
          {/* Main Image */}
          <div
            onClick={() => setLightboxOpen(true)}
            className="bg-bg-steel-soft border-border-subtle group relative aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-xl border shadow-sm"
          >
            <div className="flex h-full w-full items-center justify-center p-8 text-center text-sm opacity-60">
              [Image: {mainImage.alt}]
            </div>
            {soldOut && (
              <div className="absolute top-4 left-4 z-10">
                <Badge variant="danger" size="md">
                  {tProd("soldOut")}
                </Badge>
              </div>
            )}
          </div>

          {/* Thumbnails row (up to 4) */}
          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {images.slice(0, 4).map((img: { id: string; alt: string }, idx: number) => {
                const isLastVisible = idx === 3 && images.length > 4;
                const remaining = images.length - 3;
                return (
                  <button
                    key={img.id}
                    onClick={() => setActiveImageIndex(idx)}
                    aria-current={idx === activeImageIndex}
                    className={`bg-bg-steel-soft relative aspect-square w-20 shrink-0 overflow-hidden rounded-xl border transition-all ${
                      idx === activeImageIndex
                        ? "border-action-primary ring-action-primary/30 ring-2"
                        : "border-border-subtle hover:opacity-80"
                    }`}
                  >
                    {/* token-check-ignore */}
                    <div className="flex h-full w-full items-center justify-center p-2 text-center text-[10px] opacity-70">
                      {img.alt}
                    </div>
                    {isLastVisible && (
                      <div className="bg-bg-scrim/80 text-text-on-steel absolute inset-0 flex items-center justify-center text-xs font-bold">
                        +{remaining}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: DETAILS & ACTIONS (~45% / 5 cols on lg) */}
        <div className="space-y-6 lg:col-span-5">
          <div className="space-y-3">
            <h1 className="text-text-primary line-clamp-2 text-2xl font-black tracking-tight sm:text-3xl">
              {product.title}
            </h1>

            <div className="flex items-baseline gap-3">
              <div className="text-text-primary text-2xl font-extrabold sm:text-3xl">
                {isPriceFrom && (
                  <span className="text-text-muted mr-1.5 text-sm font-normal">
                    {tProd("priceFrom")}
                  </span>
                )}
                {formatTzs(displayPrice)}
              </div>
              {soldOut ? (
                <Badge variant="danger" size="sm">
                  {tProd("soldOut")}
                </Badge>
              ) : currentVariant && currentVariant.stock <= 5 ? (
                <Badge variant="warning" size="sm">
                  {tProd("inStock", { count: currentVariant.stock })}
                </Badge>
              ) : (
                <Badge variant="success" size="sm">
                  In stock
                </Badge>
              )}
            </div>
          </div>

          {/* Seller Block */}
          <Card className="bg-bg-raised border-border-subtle flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="bg-bg-steel-soft text-text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold">
                {product.store.name.charAt(0)}
              </div>
              <div>
                <Link
                  href={`/dev/pages/store/${product.store.slug}`}
                  className="text-text-primary flex items-center gap-1.5 text-sm font-bold hover:underline"
                >
                  <span>{product.store.name}</span>
                  {product.store.verified && (
                    <CheckCircle2 className="text-action-primary h-4 w-4" />
                  )}
                </Link>
                <p className="text-text-muted text-xs">{product.store.location}</p>
              </div>
            </div>
            <a href="#report-seller" className="text-text-muted text-xs hover:underline">
              Report seller
            </a>
          </Card>

          {/* Variants Selector */}
          {product.optionGroups.length > 0 && (
            <OptionPicker
              optionGroups={product.optionGroups}
              selectedValues={selectedOptions}
              onSelect={(gId: string, vId: string) =>
                setSelectedOptions((prev) => ({ ...prev, [gId]: vId }))
              }
              isAvailable={(gId: string, vId: string) =>
                isOptionValueAvailable(product.variants, gId, vId, selectedOptions)
              }
            />
          )}

          {/* Quantity Stepper */}
          <div className="space-y-2">
            <label className="text-text-primary text-xs font-semibold">{tProd("quantity")}</label>
            <QuantityStepper quantity={quantity} maxQuantity={maxStock} onChange={setQuantity} />
          </div>

          {/* Desktop Actions */}
          <div className="hidden space-y-3 lg:block">
            <Button
              type="button"
              disabled={!canAction || soldOut}
              onClick={() => handleStubAction("Order now")}
              className="bg-action-primary text-on-action-primary hover:bg-action-primary-hover h-12 w-full rounded-full font-bold shadow-md disabled:opacity-50"
            >
              {!canAction ? tProd("selectOptions") : tProd("orderNow")}
            </Button>
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={!canAction || soldOut}
                onClick={() => handleStubAction("Add to cart")}
                className="h-11 flex-1 rounded-full font-semibold disabled:opacity-50"
              >
                {!canAction ? tProd("selectOptions") : tProd("addToCart")}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleShare}
                className="h-11 gap-2 rounded-full px-5 font-semibold"
              >
                <Share2 className="h-4 w-4" />
                <span>{tProd("share")}</span>
              </Button>
            </div>
          </div>

          {/* Contact Row */}
          <div className="border-border-subtle border-t pt-4">
            <div className="flex items-center justify-between">
              <span className="text-text-primary text-xs font-semibold">Contact seller</span>
              {waLink || telLink || smsLink ? (
                <div className="flex items-center gap-3">
                  {waLink && (
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Chat on WhatsApp"
                      className="bg-bg-steel-soft hover:bg-action-primary hover:text-on-action-primary flex h-10 w-10 items-center justify-center rounded-full transition-colors"
                      title="Chat on WhatsApp"
                    >
                      <MessageSquare className="h-5 w-5" />
                    </a>
                  )}
                  {smsLink && (
                    <a
                      href={smsLink}
                      aria-label="Send SMS"
                      className="bg-bg-steel-soft hover:bg-action-primary hover:text-on-action-primary flex h-10 w-10 items-center justify-center rounded-full transition-colors"
                      title="Send SMS"
                    >
                      <MessageSquare className="h-5 w-5" />
                    </a>
                  )}
                  {telLink && (
                    <a
                      href={telLink}
                      aria-label="Call seller"
                      className="bg-bg-steel-soft hover:bg-action-primary hover:text-on-action-primary flex h-10 w-10 items-center justify-center rounded-full transition-colors"
                      title="Call seller"
                    >
                      <Phone className="h-5 w-5" />
                    </a>
                  )}
                </div>
              ) : (
                <p className="text-text-muted text-xs">Contact the seller through an order</p>
              )}
            </div>
          </div>

          {/* Payment Box */}
          {product.store.paymentTypes.length > 0 && (
            <Card className="bg-bg-raised border-border-subtle space-y-3 p-4 text-xs">
              <div className="flex items-center justify-between font-bold">
                <span>Payment</span>
                <div className="flex gap-2">
                  {product.store.paymentTypes.map((pt: string) => (
                    <Badge key={pt} variant="neutral" size="sm">
                      {pt === "mobile_money" ? "Mobile money" : "Bank transfer"}
                    </Badge>
                  ))}
                </div>
              </div>
              <p className="text-text-muted leading-relaxed">
                You pay the seller directly. Payment is confirmed by the seller.
              </p>
            </Card>
          )}

          {/* Delivery Box */}
          <Card className="bg-bg-raised border-border-subtle space-y-2 p-4 text-xs">
            <div className="font-bold">Delivery</div>
            <p className="text-text-muted leading-relaxed">
              {product.store.delivery.regionNames.length > 0
                ? `${product.store.delivery.regionNames[0]} from ${formatTzs(product.store.delivery.minFeeTzs || 3000)} · Other regions from ${formatTzs(8000)}`
                : "Delivery arranged with the seller"}
            </p>
          </Card>
        </div>
      </div>

      {/* FULL WIDTH SECTIONS BELOW */}
      <div className="space-y-8">
        {/* Description Section */}
        <Card className="bg-bg-raised border-border-subtle space-y-4 p-6">
          <h2 className="text-text-primary text-base font-bold">{tProd("description")}</h2>
          <div
            className={`text-text-muted text-sm leading-relaxed whitespace-pre-line ${
              !descriptionExpanded && product.description.length > 600 ? "line-clamp-4" : ""
            }`}
          >
            {product.description}
          </div>
          {product.description.length > 600 && (
            <button
              onClick={() => setDescriptionExpanded(!descriptionExpanded)}
              className="text-link text-xs font-semibold hover:underline"
            >
              {descriptionExpanded ? "Show less" : "Read more"}
            </button>
          )}
        </Card>

        {/* Details Section */}
        <Card className="bg-bg-raised border-border-subtle space-y-3 p-6 text-sm">
          <h2 className="text-text-primary text-base font-bold">Product Details</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {product.brand && (
              <div>
                <span className="text-text-muted text-xs">Brand:</span>{" "}
                <span className="font-semibold">{product.brand}</span>
              </div>
            )}
            {product.condition && (
              <div>
                <span className="text-text-muted text-xs">Condition:</span>{" "}
                <span className="font-semibold uppercase">{product.condition}</span>
              </div>
            )}
            <div>
              <span className="text-text-muted text-xs">Category:</span>{" "}
              <span className="font-semibold">{product.categoryName}</span>
            </div>
            {product.listedDate && (
              <div>
                <span className="text-text-muted text-xs">Listed date:</span>{" "}
                <span className="font-semibold">{product.listedDate}</span>
              </div>
            )}
          </div>
        </Card>

        {/* More from this shop */}
        {product.moreFromShop.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-text-primary text-lg font-bold">More from this shop</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
              {product.moreFromShop.slice(0, 4).map((p: ProductCardVM, idx: number) => (
                <ProductCard key={idx} {...p} href={`/dev/pages/product/${p.slug}`} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* STICKY MOBILE BOTTOM ACTION BAR */}
      <div className="bg-bg-panel/95 border-border-subtle fixed inset-x-0 bottom-0 z-40 border-t p-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            {waLink && (
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="bg-bg-steel-soft flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
              >
                <MessageSquare className="h-5 w-5" />
              </a>
            )}
            {telLink && (
              <a
                href={telLink}
                aria-label="Call"
                className="bg-bg-steel-soft flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
              >
                <Phone className="h-5 w-5" />
              </a>
            )}
          </div>
          <Button
            type="button"
            disabled={!canAction || soldOut}
            onClick={() => handleStubAction("Order now")}
            className="bg-action-primary text-on-action-primary hover:bg-action-primary-hover h-11 flex-1 rounded-full text-xs font-bold shadow disabled:opacity-50"
          >
            {!canAction ? tProd("selectOptions") : tProd("orderNow")}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!canAction || soldOut}
            onClick={() => handleStubAction("Add to cart")}
            className="h-11 rounded-full px-4 text-xs font-semibold disabled:opacity-50"
          >
            Cart
          </Button>
        </div>
      </div>

      {/* LIGHTBOX DIALOG */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-3xl p-4 sm:p-6">
          <DialogTitle className="sr-only">Product Image Lightbox</DialogTitle>
          <DialogDescription className="sr-only">Expanded view of product images</DialogDescription>
          <div className="relative flex flex-col items-center space-y-4">
            <div className="bg-bg-steel-soft flex aspect-[4/3] w-full items-center justify-center rounded-xl p-8 text-lg font-bold">
              [Lightbox Image: {mainImage.alt}]
            </div>
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length)
                }
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>
              <span className="text-xs">
                {activeImageIndex + 1} of {images.length}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveImageIndex((prev) => (prev + 1) % images.length)}
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
