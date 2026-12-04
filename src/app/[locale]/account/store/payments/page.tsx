import { Suspense } from "react";
import { getPaymentsData } from "@/modules/seller/payments/repository";
import { PaymentsView } from "@/modules/seller/payments/payments-view";
import { Skeleton } from "@/components/ui/skeleton";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    tab?: string;
    q?: string;
    sort?: string;
    page?: string;
    devSellerStatus?: string;
  }>;
};

export const metadata = {
  robots: { index: false, follow: false },
};

function PaymentsSkeleton() {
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

async function PaymentsContent({ params, searchParams }: Props) {
  await params;
  const resolvedSearch = await searchParams;
  const model = await getPaymentsData(resolvedSearch.devSellerStatus, resolvedSearch);
  return <PaymentsView model={model} searchParams={resolvedSearch} />;
}

export default function SellerPaymentsPage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<PaymentsSkeleton />}>
      <PaymentsContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
