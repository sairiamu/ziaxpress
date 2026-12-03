import { notFound } from "next/navigation";
import { MarketplaceHeader } from "@/components/shells/marketplace-header";
import { MarketplaceFooter } from "@/components/shells/marketplace-footer";
import { LandingView } from "@/modules/catalogue/components/views";
import { FIXTURE_PRODUCTS } from "@/dev/fixtures";
import { parseSearchParams } from "@/modules/catalogue/search-params";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const metadata = { robots: { index: false, follow: false } };

export default async function LandingDevPage({ params, searchParams }: Props) {
  if (process.env.NODE_ENV === "production") notFound();
  await params;
  const rawSp = await searchParams;
  const parsedSp = parseSearchParams(rawSp);

  const carouselProducts = FIXTURE_PRODUCTS.slice(0, 5).map((p) => ({
    ...p,
    href: `/dev/pages/product/${p.slug}`,
  }));
  const gridProducts = FIXTURE_PRODUCTS.map((p) => ({
    ...p,
    href: `/dev/pages/product/${p.slug}`,
  }));

  return (
    <div className="bg-bg-page text-text-primary flex min-h-screen flex-col">
      <MarketplaceHeader user={{ name: "Amina Seller", email: "amina@store.tz" }} cartCount={3} />
      <main className="mx-auto w-full max-w-[var(--size-max-width)] flex-1 px-4 py-8 sm:px-6">
        <LandingView
          carouselProducts={carouselProducts}
          gridProducts={gridProducts}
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
