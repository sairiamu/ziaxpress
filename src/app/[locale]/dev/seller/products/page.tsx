import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getProductsData } from "@/modules/seller/products/repository";
import { ProductsView } from "@/modules/seller/products/products-view";
import { Skeleton } from "@/components/ui/skeleton";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string; q?: string; sort?: string; page?: string }>;
};

export const metadata = {
  robots: { index: false, follow: false },
};

function ProductsSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
      </div>
      <Skeleton className="h-12 w-full rounded-xl" />
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}

async function ProductsContent({ params, searchParams }: Props) {
  await params;
  const resolvedSearch = await searchParams;
  const model = await getProductsData(undefined, resolvedSearch);
  return <ProductsView model={model} searchParams={resolvedSearch} />;
}

export default function SellerProductsPage({ params, searchParams }: Props) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  return (
    <Suspense fallback={<ProductsSkeleton />}>
      <ProductsContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
