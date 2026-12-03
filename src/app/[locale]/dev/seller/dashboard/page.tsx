import { notFound } from "next/navigation";
import { getDashboardData } from "@/modules/seller/dashboard/repository";
import { DashboardView } from "@/modules/seller/dashboard/dashboard-view";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
};

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function SellerDashboardPage({ params, searchParams }: Props) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  await params;
  const resolvedSearch = await searchParams;
  const model = await getDashboardData(undefined, resolvedSearch.q);

  return <DashboardView model={model} searchQuery={resolvedSearch.q} />;
}
