import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getDashboardData } from "@/modules/seller/dashboard/repository";
import { DashboardView } from "@/modules/seller/dashboard/dashboard-view";
import { Skeleton } from "@/components/ui/skeleton";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
};

export const metadata = {
  robots: { index: false, follow: false },
};

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}

async function DashboardContent({ params, searchParams }: Props) {
  await params;
  const resolvedSearch = await searchParams;
  const model = await getDashboardData(undefined, resolvedSearch.q);
  return <DashboardView model={model} searchQuery={resolvedSearch.q} />;
}

export default function SellerDashboardPage({ params, searchParams }: Props) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
