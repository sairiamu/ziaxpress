import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getOrdersData } from "@/modules/seller/orders/repository";
import { OrdersView } from "@/modules/seller/orders/orders-view";
import { Skeleton } from "@/components/ui/skeleton";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string; q?: string; sort?: string; page?: string }>;
};

export const metadata = {
  robots: { index: false, follow: false },
};

function OrdersSkeleton() {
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

async function OrdersContent({ params, searchParams }: Props) {
  await params;
  const resolvedSearch = await searchParams;
  const model = await getOrdersData(undefined, resolvedSearch);
  return <OrdersView model={model} searchParams={resolvedSearch} />;
}

export default function SellerOrdersPage({ params, searchParams }: Props) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  return (
    <Suspense fallback={<OrdersSkeleton />}>
      <OrdersContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
