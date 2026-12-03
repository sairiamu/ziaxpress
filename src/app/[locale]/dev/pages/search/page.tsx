import { notFound } from "next/navigation";
import { MarketplaceHeader } from "@/components/shells/marketplace-header";
import { MarketplaceFooter } from "@/components/shells/marketplace-footer";
import { SearchResultsView } from "@/modules/catalogue/components/views";
import { FIXTURE_PRODUCTS, FIXTURE_STORES } from "@/dev/fixtures";
import { parseSearchParams } from "@/modules/catalogue/search-params";
import { SearchResultsVM, StoreVM } from "@/modules/catalogue/view-models";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata = { robots: { index: false, follow: false } };

export default async function SearchDevPage({ params, searchParams }: Props) {
  if (process.env.NODE_ENV === "production") notFound();
  await params;
  const rawSp = await searchParams;
  const parsedSp = parseSearchParams(rawSp);

  const query = parsedSp.q?.toLowerCase() || "";
  const filteredProducts = FIXTURE_PRODUCTS.filter((p) =>
    query
      ? p.title.toLowerCase().includes(query) || p.storeName.toLowerCase().includes(query)
      : true
  ).map((p) => ({
    ...p,
    href: `/dev/pages/product/${p.slug}`,
  }));

  const filteredStores: StoreVM[] = FIXTURE_STORES.filter((s) =>
    query ? s.name.toLowerCase().includes(query) || s.location.toLowerCase().includes(query) : true
  ).map((s) => ({
    ...s,
    callPhone: "+255712345678",
    whatsappPhone: "+255712345678",
    paymentTypes: ["mobile_money", "bank_transfer"] as ("mobile_money" | "bank_transfer")[],
    delivery: { regionNames: ["Dar es Salaam"], minFeeTzs: 3000, pickup: true },
  }));

  const results: SearchResultsVM = {
    query: parsedSp.q,
    tab: parsedSp.tab,
    products: filteredProducts,
    shops: filteredStores,
    totalCount: parsedSp.tab === "shops" ? filteredStores.length : filteredProducts.length,
    page: parsedSp.page,
    totalPages: 1,
  };

  return (
    <div className="bg-bg-page text-text-primary flex min-h-screen flex-col">
      <MarketplaceHeader user={{ name: "Amina Seller", email: "amina@store.tz" }} cartCount={3} />
      <main className="mx-auto w-full max-w-[var(--size-max-width)] flex-1 px-4 py-8 sm:px-6">
        <SearchResultsView
          results={results}
          searchParams={parsedSp}
          regions={["Dar es Salaam", "Arusha", "Iringa", "Moshi", "Zanzibar"]}
          categories={[
            { slug: "textiles", name: "Textiles & Fabrics" },
            { slug: "crafts", name: "Handmade Crafts" },
            { slug: "jewelry", name: "Gems & Jewelry" },
          ]}
          brands={["Mama Aisha", "Ruaha", "Kibo"]}
        />
      </main>
      <MarketplaceFooter />
    </div>
  );
}
