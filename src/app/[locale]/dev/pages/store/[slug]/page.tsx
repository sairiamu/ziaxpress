import { notFound } from "next/navigation";
import { MarketplaceHeader } from "@/components/shells/marketplace-header";
import { MarketplaceFooter } from "@/components/shells/marketplace-footer";
import { StoreView } from "@/modules/catalogue/components/views";
import { FIXTURE_PRODUCTS, FIXTURE_STORES } from "@/dev/fixtures";
import { parseSearchParams } from "@/modules/catalogue/search-params";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata = { robots: { index: false, follow: false } };

export default async function StoreDevPage({ params, searchParams }: Props) {
  if (process.env.NODE_ENV === "production") notFound();
  const { slug } = await params;
  const rawSp = await searchParams;
  const parsedSp = parseSearchParams(rawSp);

  const store = FIXTURE_STORES.find((s) => s.slug === slug) || FIXTURE_STORES[0]!;
  const storeProducts = FIXTURE_PRODUCTS.filter((p) => p.storeName === store.name).map((p) => ({
    ...p,
    href: `/dev/pages/product/${p.slug}`,
  }));

  return (
    <div className="bg-bg-page text-text-primary flex min-h-screen flex-col">
      <MarketplaceHeader user={{ name: "Amina Seller", email: "amina@store.tz" }} cartCount={3} />
      <main className="mx-auto w-full max-w-[var(--size-max-width)] flex-1 px-4 py-8 sm:px-6">
        <StoreView
          store={{
            ...store,
            callPhone: "+255712345678",
            whatsappPhone: "+255712345678",
            paymentTypes: ["mobile_money", "bank_transfer"],
            delivery: { regionNames: ["Dar es Salaam"], minFeeTzs: 3000, pickup: true },
          }}
          products={storeProducts}
          searchParams={parsedSp}
          totalCount={storeProducts.length}
          totalPages={1}
        />
      </main>
      <MarketplaceFooter />
    </div>
  );
}
