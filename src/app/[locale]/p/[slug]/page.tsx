import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { MarketplaceHeader } from "@/components/shells/marketplace-header";
import { MarketplaceFooter } from "@/components/shells/marketplace-footer";
import { ProductPageView } from "@/modules/catalogue/components/product-page-view";
import { lookupProductFixture } from "@/dev/product-fixture-lookup";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export const instant = false;

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const product = lookupProductFixture(slug);
  if (!product) return {};

  const title = `${product.title} | ZiaXpress`;
  const description = product.description.slice(0, 160);
  const canonical = `https://ziaxpress.com/${locale}/p/${slug}`;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        sw: `https://ziaxpress.com/sw/p/${slug}`,
        en: `https://ziaxpress.com/en/p/${slug}`,
      },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
    },
  };
}

export default async function PublicProductPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const product = lookupProductFixture(slug);
  if (!product) {
    notFound();
  }

  // JSON-LD Product Schema
  const jsonLd = {
    "@context": "https://schema.org/",
    "@type": "Product",
    name: product.title,
    description: product.description,
    brand: {
      "@type": "Brand",
      name: product.brand || product.store.name,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "TZS",
      price: product.variants[0]?.priceTzs || 0,
      availability:
        product.variants.some((v: { stock: number }) => v.stock > 0)
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="bg-bg-page text-text-primary flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <MarketplaceHeader user={{ name: "Amina Seller", email: "amina@store.tz" }} cartCount={3} />
      <main className="mx-auto w-full max-w-[var(--size-max-width)] flex-1 px-4 py-8 sm:px-6">
        <ProductPageView product={product} />
      </main>
      <MarketplaceFooter />
    </div>
  );
}
