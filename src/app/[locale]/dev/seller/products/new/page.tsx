import { notFound } from "next/navigation";
import { PageHeader } from "@/components/composites/page-header";
import { EmptyState } from "@/components/composites/empty-state";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { routes } from "@/config/routes";

type Props = {
  params: Promise<{ locale: string }>;
};

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function SellerNewProductPage({ params }: Props) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  await params;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Add New Product" description="Product creation form placeholder." />
      <EmptyState
        title="Coming Soon"
        description="Product creation form is not available yet in this phase. Real form arrives in Phase 4."
        action={
          <Button asChild className="bg-action-primary text-on-action-primary">
            <Link href={routes.seller.products()}>Back to Products</Link>
          </Button>
        }
      />
    </div>
  );
}
