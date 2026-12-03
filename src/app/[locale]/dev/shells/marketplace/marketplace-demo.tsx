"use client";

import { MarketplaceHeader } from "@/components/shells/marketplace-header";
import { MarketplaceFooter } from "@/components/shells/marketplace-footer";
import { ProductCard } from "@/components/composites/product-card";
import { StoreCard } from "@/components/composites/store-card";
import { FIXTURE_PRODUCTS, FIXTURE_STORES } from "@/dev/fixtures";
import { Badge } from "@/components/ui/badge";

export function MarketplaceDemo() {
  return (
    /* token-check-ignore: legacy demo page exception */
    <div className="bg-bg-page text-text-primary flex min-h-screen flex-col">
      <MarketplaceHeader user={{ name: "Amina Seller", email: "amina@store.tz" }} cartCount={3} />

      <main
        id="main-content"
        className="mx-auto w-full max-w-[var(--size-max-width)] flex-1 px-4 py-8 sm:px-6"
      >
        <div className="mb-12">
          <h2 className="mb-6 text-2xl font-bold tracking-tight">Featured Shops</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FIXTURE_STORES.slice(0, 3).map((store) => (
              <StoreCard
                key={store.id}
                name={store.name}
                location={store.location}
                productCount={store.productCount}
                href={`/store/${store.slug}`}
              />
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-6 text-2xl font-bold tracking-tight">Marketplace Products</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {FIXTURE_PRODUCTS.map((prod) => (
              <ProductCard
                key={prod.id}
                title={prod.title}
                price={prod.price}
                isPriceFrom={prod.isPriceFrom}
                storeName={prod.storeName}
                href={`/p/${prod.slug}`}
                action={prod.action}
                onAction={() => {}}
                badge={
                  prod.action === "soldOut" ? (
                    <Badge className="bg-status-danger-fg text-text-inverse">Sold Out</Badge>
                  ) : prod.isPriceFrom ? (
                    <Badge className="bg-action-primary text-on-action-primary">From</Badge>
                  ) : undefined
                }
              />
            ))}
          </div>
        </div>
      </main>

      <MarketplaceFooter />
    </div>
  );
}
