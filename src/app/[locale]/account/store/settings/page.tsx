import { Suspense } from "react";
import { getSettingsData } from "@/modules/seller/settings/repository";
import { SettingsView } from "@/modules/seller/settings/settings-view";
import { Skeleton } from "@/components/ui/skeleton";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ devSellerStatus?: string }>;
};

export const metadata = {
  robots: { index: false, follow: false },
};

function SettingsSkeleton() {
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

async function SettingsContent({ params, searchParams }: Props) {
  await params;
  const resolvedSearch = await searchParams;
  const model = await getSettingsData(resolvedSearch.devSellerStatus);
  return <SettingsView model={model} />;
}

export default function SellerSettingsPage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<SettingsSkeleton />}>
      <SettingsContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
