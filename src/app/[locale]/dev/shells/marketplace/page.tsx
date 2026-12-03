/**
 * @dev-page Dev showcase for marketplace shell. Exempt from i18n rule for fixture text.
 */
import { notFound } from "next/navigation";
import { MarketplaceHeader } from "@/components/shells/marketplace-header";
import { MarketplaceFooter } from "@/components/shells/marketplace-footer";
import { MarketplaceDemoContent } from "./marketplace-demo-content";

type Props = {
  params: Promise<{ locale: string }>;
};

export const instant = false;

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function MarketplaceShellDevPage({ params }: Props) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  await params;

  return (
    /* token-check-ignore: legacy demo page exception */
    <div className="bg-bg-page text-text-primary flex min-h-screen flex-col">
      <MarketplaceHeader user={{ name: "Amina Seller", email: "amina@store.tz" }} cartCount={3} />
      <MarketplaceDemoContent />
      <MarketplaceFooter />
    </div>
  );
}
