"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { SearchBar } from "@/components/composites/search-bar";
import { ProductCard, ProductCardProps } from "@/components/composites/product-card";
import { StoreCard } from "@/components/composites/store-card";
import { EmptyState } from "@/components/composites/empty-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HeroCarousel } from "./hero-carousel";
import { FilterChips } from "./filter-chips";
import { CategoryPanel } from "./category-panel";
import { ResultsToolbar } from "./results-toolbar";
import { PaginationLinks } from "./pagination-links";
import { ProductGallery } from "./product-gallery";
import { OptionPicker } from "./option-picker";
import { QuantityStepper } from "./quantity-stepper";
import { ContactChannels } from "./contact-channels";
import { PaymentBox } from "./payment-box";
import { DeliveryBox } from "./delivery-box";
import { ShareButton } from "./share-button";
import { StickyOrderBar } from "./sticky-order-bar";
import { StoreHeader } from "./store-header";
import { SearchParamsState } from "../search-params";
import { ProductDetailVM, SearchResultsVM, StoreVM } from "../view-models";
import {
  resolveVariant,
  priceRange,
  isSoldOut,
  maxQuantity,
  isOptionValueAvailable,
} from "../variants";
import { formatTzs } from "@/lib/money";

export type LandingViewProps = {
  carouselProducts: ProductCardProps[];
  gridProducts: ProductCardProps[];
  searchParams: SearchParamsState;
  regions?: string[];
  categories?: { slug: string; name: string }[];
  brands?: string[];
  onSearch?: (q: string) => void;
};

export function LandingView({
  carouselProducts,
  gridProducts,
  searchParams,
  regions,
  categories,
  brands,
  onSearch,
}: LandingViewProps) {
  const t = useTranslations("header");

  return (
    <div className="space-y-8 pb-16">
      {/* Hero Panel */}
      {/* token-check-ignore: catalogue component exception */}
      <div className="bg-bg-steel text-text-on-steel relative overflow-hidden rounded-3xl p-6 shadow-sm sm:p-12">
        <div className="mx-auto max-w-2xl space-y-6 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Discover Trusted Independent Sellers in Tanzania
          </h1>
          <p className="text-sm opacity-90 sm:text-base">
            Buy authentic products with secure mobile-money verification.
          </p>
          <div className="mx-auto max-w-md">
            <SearchBar
              onSubmitQuery={onSearch || (() => {})}
              placeholder={t("searchPlaceholder")}
            />
          </div>
        </div>
        <div className="mt-8">
          <HeroCarousel products={carouselProducts} />
        </div>
      </div>

      <div className="space-y-4">
        <FilterChips
          searchParams={searchParams}
          regions={regions}
          categories={categories}
          brands={brands}
        />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
          {gridProducts.map((p, idx) => (
            <ProductCard key={idx} {...p} />
          ))}
        </div>
      </div>
    </div>
  );
}

export type SearchResultsViewProps = {
  results: SearchResultsVM;
  searchParams: SearchParamsState;
  regions?: string[];
  categories?: { slug: string; name: string }[];
  brands?: string[];
};

export function SearchResultsView({
  results,
  searchParams,
  regions,
  categories,
  brands,
}: SearchResultsViewProps) {
  const t = useTranslations("search");

  return (
    <div className="space-y-6 pb-16">
      <FilterChips
        searchParams={searchParams}
        regions={regions}
        categories={categories}
        brands={brands}
      />
      <ResultsToolbar searchParams={searchParams} totalCount={results.totalCount} />

      <div className="flex gap-8">
        {categories && categories.length > 0 && (
          <CategoryPanel categories={categories} searchParams={searchParams} />
        )}

        <div className="flex-1 space-y-8">
          {results.tab === "shops" ? (
            results.shops.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {results.shops.map((shop) => (
                  <StoreCard
                    key={shop.id}
                    name={shop.name}
                    location={shop.location}
                    productCount={shop.productCount}
                    href={`/store/${shop.slug}`}
                  />
                ))}
              </div>
            ) : (
              <EmptyState title={t("noResultsTitle")} description={t("noResultsHint")} />
            )
          ) : results.products.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
              {results.products.map((p) => (
                <ProductCard
                  key={p.id}
                  title={p.title}
                  price={p.price}
                  isPriceFrom={p.isPriceFrom}
                  storeName={p.storeName}
                  href={`/p/${p.slug}`}
                  action={p.action}
                  actionLabel={p.actionLabel}
                />
              ))}
            </div>
          ) : (
            <EmptyState title={t("noResultsTitle")} description={t("noResultsHint")} />
          )}

          <PaginationLinks searchParams={searchParams} totalPages={results.totalPages} />
        </div>
      </div>
    </div>
  );
}

export type ProductDetailViewProps = {
  product: ProductDetailVM;
  onAddToCart?: (variantId: string, qty: number) => void;
  onOrderNow?: (variantId: string, qty: number) => void;
};

export function ProductDetailView({ product, onAddToCart, onOrderNow }: ProductDetailViewProps) {
  const t = useTranslations("product");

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

  const currentVariant = resolveVariant(product.variants, selectedOptions);
  const soldOut = isSoldOut(product.variants);
  const range = priceRange(product.variants);

  const displayPrice = currentVariant ? currentVariant.priceTzs : range.min;
  const isPriceFrom = !currentVariant && range.min !== range.max;
  const maxStock = currentVariant ? maxQuantity(currentVariant.stock) : 10;
  const canAction = currentVariant && currentVariant.stock > 0;

  const handleOptionSelect = (groupId: string, valueId: string) => {
    setSelectedOptions((prev) => ({ ...prev, [groupId]: valueId }));
  };

  const handleActionClick = (actionType: "cart" | "order") => {
    if (!currentVariant) return;
    if (actionType === "cart") {
      onAddToCart?.(currentVariant.id, quantity);
    } else {
      onOrderNow?.(currentVariant.id, quantity);
    }
  };

  return (
    <div className="space-y-8 pb-24 md:pb-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <ProductGallery images={product.images} title={product.title} />

        <div className="space-y-6">
          <div className="space-y-2">
            <Link
              href={`/store/${product.store.slug}`}
              className="text-text-muted text-xs font-semibold hover:underline"
            >
              {t("soldBy", { store: product.store.name })} ({product.store.location})
            </Link>
            <h1 className="text-text-primary text-2xl font-bold tracking-tight sm:text-3xl">
              {product.title}
            </h1>
            <div className="text-text-primary text-2xl font-extrabold">
              {isPriceFrom && (
                <span className="text-text-muted mr-1.5 text-sm font-normal">{t("priceFrom")}</span>
              )}
              {formatTzs(displayPrice)}
            </div>
          </div>

          {soldOut ? (
            <Badge variant="danger" size="md">
              {t("soldOut")}
            </Badge>
          ) : currentVariant && currentVariant.stock <= 5 ? (
            <p className="text-status-warning-fg text-xs font-semibold">
              {t("inStock", { count: currentVariant.stock })}
            </p>
          ) : null}

          {product.optionGroups.length > 0 && (
            <OptionPicker
              optionGroups={product.optionGroups}
              selectedValues={selectedOptions}
              onSelect={handleOptionSelect}
              isAvailable={(gId, vId) =>
                isOptionValueAvailable(product.variants, gId, vId, selectedOptions)
              }
            />
          )}

          <QuantityStepper quantity={quantity} maxQuantity={maxStock} onChange={setQuantity} />

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              disabled={!canAction || soldOut}
              onClick={() => handleActionClick("order")}
              className="bg-action-primary text-on-action-primary hover:bg-action-primary-hover h-12 flex-1 rounded-full font-bold shadow-md disabled:opacity-50"
            >
              {!canAction ? t("selectOptions") : t("orderNow")}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!canAction || soldOut}
              onClick={() => handleActionClick("cart")}
              className="h-12 flex-1 rounded-full font-bold disabled:opacity-50"
            >
              {!canAction ? t("selectOptions") : t("addToCart")}
            </Button>
          </div>

          <div className="border-border-subtle flex items-center justify-between border-t pt-4">
            <ContactChannels
              callPhone={product.store.callPhone}
              whatsappPhone={product.store.whatsappPhone}
              productTitle={product.title}
              productSlug={product.slug}
            />
            <ShareButton
              title={product.title}
              url={
                typeof window !== "undefined"
                  ? window.location.href
                  : `https://ziaxpress.com/p/${product.slug}`
              }
            />
          </div>

          <PaymentBox paymentTypes={product.store.paymentTypes} />
          <DeliveryBox delivery={product.store.delivery} />
        </div>
      </div>

      {/* Description */}
      <Card className="bg-bg-raised border-border-subtle space-y-3 p-6">
        <h2 className="text-text-primary text-base font-bold">{t("description")}</h2>
        <p className="text-text-muted text-sm leading-relaxed">{product.description}</p>
      </Card>

      <StickyOrderBar
        price={displayPrice}
        isPriceFrom={isPriceFrom}
        disabled={!canAction || soldOut}
        onOrderNow={() => handleActionClick("order")}
        orderNowLabel={!canAction ? t("selectOptions") : t("orderNow")}
      />
    </div>
  );
}

export type StoreViewProps = {
  store: StoreVM;
  products: ProductCardProps[];
  searchParams: SearchParamsState;
  totalCount: number;
  totalPages: number;
  onSearch?: (q: string) => void;
};

export function StoreView({
  store,
  products,
  searchParams,
  totalCount,
  totalPages,
  onSearch,
}: StoreViewProps) {
  return (
    <div className="space-y-8 pb-16">
      <StoreHeader
        name={store.name}
        location={store.location}
        productCount={store.productCount}
        callPhone={store.callPhone}
        whatsappPhone={store.whatsappPhone}
        slug={store.slug}
        onSearch={onSearch}
      />

      <div className="space-y-6">
        <ResultsToolbar searchParams={searchParams} totalCount={totalCount} />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
          {products.map((p, idx) => (
            <ProductCard key={idx} {...p} />
          ))}
        </div>

        <PaginationLinks searchParams={searchParams} totalPages={totalPages} />
      </div>
    </div>
  );
}
