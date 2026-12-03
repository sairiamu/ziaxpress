import { notFound } from "next/navigation";
import { getShippingData } from "@/modules/seller/shipping/repository";
import { ShippingView } from "@/modules/seller/shipping/shipping-view";

type Props = {
  params: Promise<{ locale: string }>;
};

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function SellerShippingPage({ params }: Props) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  await params;
  const model = await getShippingData();

  return <ShippingView model={model} />;
}
