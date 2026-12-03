import { notFound } from "next/navigation";
import { MarketplaceHeader } from "@/components/shells/marketplace-header";
import { MarketplaceFooter } from "@/components/shells/marketplace-footer";
import { ProductDetailView } from "@/modules/catalogue/components/views";
import { ProductDetailVM } from "@/modules/catalogue/view-models";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

export const metadata = { robots: { index: false, follow: false } };

export default async function ProductDetailDevPage({ params }: Props) {
  if (process.env.NODE_ENV === "production") notFound();
  const { slug } = await params;

  // Mock product detail VM based on slug
  const product: ProductDetailVM = {
    id: "p1",
    slug,
    title:
      slug === "kilimanjaro-coffee"
        ? "Organic Kilimanjaro Coffee Beans (1kg)"
        : "Kitenge Ankara Fabric (6 yards)",
    description:
      "High quality authentic material sourced directly from local Tanzanian artisans with vibrant traditional patterns and durable weave.",
    brand: "Mama Aisha",
    categorySlug: "textiles",
    images: [
      { id: "img1", alt: "Front view" },
      { id: "img2", alt: "Close up detail" },
      { id: "img3", alt: "Pattern texture" },
    ],
    optionGroups: [
      {
        id: "size",
        name: "Size",
        values: [
          { id: "s1", label: "Standard (6 yards)" },
          { id: "s2", label: "Extra (10 yards)" },
        ],
      },
      {
        id: "color",
        name: "Colorway",
        values: [
          { id: "c1", label: "Sunset Orange" },
          { id: "c2", label: "Royal Blue" },
        ],
      },
    ],
    variants: [
      {
        id: "v1",
        optionValueIds: { size: "s1", color: "c1" },
        priceTzs: 45000,
        stock: slug === "kilimanjaro-coffee" ? 0 : 5,
      },
      { id: "v2", optionValueIds: { size: "s1", color: "c2" }, priceTzs: 45000, stock: 3 },
      { id: "v3", optionValueIds: { size: "s2", color: "c1" }, priceTzs: 70000, stock: 2 },
      { id: "v4", optionValueIds: { size: "s2", color: "c2" }, priceTzs: 70000, stock: 0 },
    ],
    store: {
      slug: "mama-aisha-textiles",
      name: "Mama Aisha Textiles",
      location: "Kariakoo, Dar es Salaam",
      callPhone: "+255712345678",
      whatsappPhone: "+255712345678",
      paymentTypes: ["mobile_money", "bank_transfer"],
      delivery: {
        regionNames: ["Dar es Salaam", "Pwani", "Morogoro"],
        minFeeTzs: 3000,
        pickup: true,
      },
    },
  };

  return (
    <div className="bg-bg-page text-text-primary flex min-h-screen flex-col">
      <MarketplaceHeader user={{ name: "Amina Seller", email: "amina@store.tz" }} cartCount={3} />
      <main className="mx-auto w-full max-w-[var(--size-max-width)] flex-1 px-4 py-8 sm:px-6">
        <ProductDetailView product={product} />
      </main>
      <MarketplaceFooter />
    </div>
  );
}
