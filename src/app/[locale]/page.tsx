import { setRequestLocale } from "next-intl/server";
import { LandingPageView } from "@/modules/catalogue/components/landing-page-view";
import { MarketplaceFooter } from "@/components/shells/marketplace-footer";
import { FIXTURE_PRODUCTS } from "@/dev/fixtures";
import { queryFixtureProducts } from "@/dev/fixture-query";
import { parseSearchParams } from "@/modules/catalogue/search-params";
import { FeaturedSlide } from "@/modules/catalogue/view-models";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const instant = false;

export default async function HomePage({ params, searchParams }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const rawSp = await searchParams;
  const parsedSp = parseSearchParams(rawSp);
  const devState = (rawSp.state as "loading" | "empty" | "error" | undefined) || "default";
  const signedIn = rawSp.auth === "in";

  const results = queryFixtureProducts(parsedSp);

  // If empty dev state requested, override results
  const effectiveResults =
    devState === "empty"
      ? { ...results, products: [], shops: [], totalCount: 0, totalPages: 1 }
      : results;

  const carouselSlides: FeaturedSlide[] = [
    ...FIXTURE_PRODUCTS.slice(0, 3).map((p, idx) => ({
      id: `slide-prod-${idx}`,
      type: "product" as const,
      product: {
        id: p.id,
        slug: p.slug,
        title: p.title,
        price: p.price,
        isPriceFrom: p.isPriceFrom,
        storeName: p.storeName,
        action: p.stock <= 0 ? ("soldOut" as const) : p.action,
        actionLabel: p.stock <= 0 ? "Sold out" : undefined,
      },
    })),
    {
      id: "slide-ad-1",
      type: "ad" as const,
      sponsored: true,
      ad: {
        title: "Sell on ZiaXpress",
        subtitle: "Reach thousands of buyers across Tanzania with secure mobile money.",
        ctaLabel: "Open your store",
        ctaHref: "/dev/seller/dashboard",
      },
    },
  ];

  const regions = ["Dar es Salaam", "Arusha", "Iringa", "Moshi", "Zanzibar", "Tabora"];
  const categories = [
    { slug: "textiles", name: "Textiles & Fabrics" },
    { slug: "crafts", name: "Handmade Crafts" },
    { slug: "jewelry", name: "Gems & Jewelry" },
    { slug: "food", name: "Food & Spices" },
    { slug: "art", name: "Art & Paintings" },
  ];
  const brands = [
    "Mama Aisha",
    "Ruaha",
    "Arusha Gems",
    "Kibo",
    "Stone Town",
    "Simiyu",
    "Coast",
    "Dar Art",
    "Swahili",
    "Miombo",
    "Safari",
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <LandingPageView
        carouselSlides={carouselSlides}
        results={effectiveResults}
        searchParams={parsedSp}
        regions={regions}
        categories={categories}
        brands={brands}
        signedIn={signedIn}
        user={signedIn ? { name: "Amina Seller", email: "amina@store.tz" } : undefined}
        devState={devState}
      />
      <MarketplaceFooter />
    </div>
  );
}
