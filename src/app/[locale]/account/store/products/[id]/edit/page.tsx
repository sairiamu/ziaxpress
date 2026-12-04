import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getProductFormModel } from "@/modules/seller/products/repository";
import { ProductFormView } from "@/modules/seller/products/product-form-view";
import { Skeleton } from "@/components/ui/skeleton";

type Props = {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ devSellerStatus?: string }>;
};

export const metadata = {
  robots: { index: false, follow: false },
};

function ProductFormSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Skeleton className="h-96 w-full rounded-xl lg:col-span-2" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    </div>
  );
}

async function EditProductContent({ params, searchParams }: Props) {
  const { locale, id } = await params;
  await searchParams;
  const model = await getProductFormModel(locale, id, "edit");
  if (!model.product) {
    notFound();
  }
  return <ProductFormView model={model} />;
}

export default function SellerEditProductPage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<ProductFormSkeleton />}>
      <EditProductContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
