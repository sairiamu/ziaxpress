import { notFound } from "next/navigation";
import { getProductsData } from "@/modules/seller/products/repository";
import { ProductsView } from "@/modules/seller/products/products-view";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ tab?: string; q?: string; sort?: string; page?: string }>;
};

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function SellerProductsPage({ params, searchParams }: Props) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  await params;
  const resolvedSearch = await searchParams;
  const model = await getProductsData(undefined, resolvedSearch);

  return <ProductsView model={model} searchParams={resolvedSearch} />;
}
