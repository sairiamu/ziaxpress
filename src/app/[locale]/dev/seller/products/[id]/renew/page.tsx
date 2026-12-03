"use client";

import * as React from "react";
import { notFound, useParams } from "next/navigation";
import { sellerStore, getCurrentSeller } from "@/dev/fixtures/seller/store";
import { PageHeader } from "@/components/composites/page-header";
import { Button } from "@/components/ui/button";
import { Link, useRouter } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import { renewProductAction } from "@/modules/seller/products/actions";

export default function SellerRenewProductPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const sellerId = getCurrentSeller();
  const products = sellerStore.getProducts(sellerId);
  const product = products.find((p) => p.id === id);

  if (!product) {
    notFound();
  }

  const [success, setSuccess] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData();
    fd.set("productId", product.id);
    const res = await renewProductAction(fd);
    if (res.success) {
      setSuccess(true);
      setTimeout(() => {
        router.push(routes.seller.products());
      }, 1500);
    }
  };

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 py-8">
      <PageHeader
        title="Renew Product Listing"
        description="Extend listing validity for another 90 days."
      />

      <div className="bg-bg-panel border-border-subtle space-y-4 rounded-xl border p-6 shadow-sm">
        <div>
          <h3 className="text-text-primary text-lg font-bold">{product.title}</h3>
          <p className="text-text-muted mt-1 text-sm">
            Current expiry:{" "}
            {product.expiresAt ? new Date(product.expiresAt).toLocaleDateString() : "No expiry"}
          </p>
        </div>

        {success && (
          <div
            role="status"
            aria-live="polite"
            className="bg-status-success-bg text-status-success-fg rounded-lg p-3 text-sm font-medium"
          >
            Listing successfully renewed for 90 days!
          </div>
        )}

        <form onSubmit={handleSubmit} className="pt-4">
          <Button type="submit" className="bg-action-primary text-on-action-primary w-full">
            Renew Listing (+90 Days)
          </Button>
        </form>

        <div className="pt-2 text-center">
          <Button asChild variant="ghost" size="sm">
            <Link href={routes.seller.products()}>Back to Products</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
