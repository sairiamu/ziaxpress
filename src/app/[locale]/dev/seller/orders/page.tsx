import { notFound } from "next/navigation";
import { getOrdersData } from "@/modules/seller/orders/repository";
import { OrdersView } from "@/modules/seller/orders/orders-view";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string; q?: string; sort?: string; page?: string }>;
};

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function SellerOrdersPage({ params, searchParams }: Props) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  await params;
  const resolvedSearch = await searchParams;
  const model = await getOrdersData(undefined, resolvedSearch);

  return <OrdersView model={model} searchParams={resolvedSearch} />;
}
