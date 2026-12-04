import { Suspense } from "react";
import { getShippingData } from "@/modules/seller/shipping/repository";
import { ShippingView } from "@/modules/seller/shipping/shipping-view";
import { Skeleton } from "@/components/ui/skeleton";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ devSellerStatus?: string }>;
};

export const metadata = {
  robots: { index: false, follow: false },
};

function ShippingSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
      </div>
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}

async function ShippingContent({ params, searchParams }: Props) {
  await params;
  await searchParams;
  const model = await getShippingData();
  return <ShippingView model={model} />;
}

export default function SellerShippingPage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<ShippingSkeleton />}>
      <ShippingContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
