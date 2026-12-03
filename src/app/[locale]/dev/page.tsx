import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/composites/page-header";

type Props = {
  params: Promise<{ locale: string }>;
};

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function DevIndexPage({ params }: Props) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  const { locale } = await params;

  return (
    <div className="bg-bg-page text-text-primary mx-auto min-h-screen max-w-[var(--size-max-width)] space-y-8 p-8">
      <PageHeader
        title="ZiaXpress Developer Index"
        description="Showcase shells, design system, and Phase 1d storefront screens."
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* token-check-ignore: legacy demo component exception */}
        <div className="bg-bg-panel border-border-subtle space-y-3 rounded-2xl border p-6">
          <h2 className="text-lg font-bold">Design System & Shells</h2>
          <ul className="text-link space-y-2 text-sm">
            <li>
              <Link href={`/${locale}/dev/ui`} className="hover:underline">
                Design System Showcase (/dev/ui)
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/dev/ui/composites`} className="hover:underline">
                Composites Showcase (/dev/ui/composites)
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/dev/shells/marketplace`} className="hover:underline">
                Marketplace Shell (/dev/shells/marketplace)
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/dev/shells/seller`} className="hover:underline">
                Seller Shell (/dev/shells/seller)
              </Link>
            </li>
          </ul>
        </div>
        {/* token-check-ignore: legacy demo component exception */}
        <div className="bg-bg-panel border-border-subtle space-y-3 rounded-2xl border p-6">
          <h2 className="text-lg font-bold">Phase 1d Storefront Screens</h2>
          <ul className="text-link space-y-2 text-sm">
            <li>
              <Link href={`/${locale}/dev/pages/landing`} className="hover:underline">
                Landing Screen (/dev/pages/landing)
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/dev/pages/search?q=Kitenge`} className="hover:underline">
                Search Results (/dev/pages/search)
              </Link>
            </li>
            <li>
              <Link
                href={`/${locale}/dev/pages/product/kitenge-fabric`}
                className="hover:underline"
              >
                Product Detail Page (/dev/pages/product/kitenge-fabric)
              </Link>
            </li>
            <li>
              <Link
                href={`/${locale}/dev/pages/store/mama-aisha-textiles`}
                className="hover:underline"
              >
                Store Page (/dev/pages/store/mama-aisha-textiles)
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
