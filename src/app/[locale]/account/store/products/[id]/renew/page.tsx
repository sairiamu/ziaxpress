import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import { sellerStore, FixtureProductItem } from "@/dev/fixtures/seller/store";
import { requireFixtureSeller } from "@/lib/auth";
import { PageHeader } from "@/components/composites/page-header";
import { Button } from "@/components/ui/button";
import { renewProductAction } from "@/modules/seller/products/actions";

type Props = {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ devSellerStatus?: string }>;
};

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function SellerRenewProductPage({ params, searchParams }: Props) {
  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  const sellerId = requireFixtureSeller(resolvedSearch.devSellerStatus);
  const products = sellerStore.getProducts(sellerId);
  const product = products.find((p) => p.id === resolvedParams.id);

  if (!product) {
    notFound();
  }

  return <RenewClient product={product} />;
}

function RenewClient({ product }: { product: FixtureProductItem }) {
  const t = useTranslations("sellerRenewProduct");
  const router = useRouter();

  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6 py-8">
      <PageHeader title={t("title")} description={t("description")} />

      <div className="elevation-raised border-border-subtle bg-bg-panel space-y-4 rounded-xl border p-6 shadow-sm">
        <h3 className="text-text-primary text-base font-semibold">
          {t("productTitle", { title: product.title })}
        </h3>
        <p className="text-text-muted text-sm">
          {t("currentExpiry", {
            date: product.expiresAt
              ? new Date(product.expiresAt).toLocaleDateString()
              : "No expiry",
          })}
        </p>

        <form
          action={async (fd) => {
            fd.set("productId", product.id);
            await renewProductAction(fd);
            router.push(routes.seller.products());
          }}
          className="pt-4"
        >
          <Button type="submit" className="bg-action-primary text-on-action-primary w-full">
            {t("renewButton")}
          </Button>
        </form>
      </div>

      <div>
        <Button asChild variant="outline" size="sm">
          <Link href={routes.seller.products()}>Back to Products</Link>
        </Button>
      </div>
    </div>
  );
}
