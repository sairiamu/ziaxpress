import { notFound } from "next/navigation";
import { SellerShell } from "@/components/shells/seller-shell";
import { sellerStore, getFixtureSeller } from "@/dev/fixtures/seller/store";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function SellerDevLayout({ children, params }: Props) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  await params;
  const sellerId = getFixtureSeller();
  const orders = sellerStore.getOrders(sellerId);
  const needsVerification = orders.filter((o) => o.paymentStatus === "submitted").length;
  const stockAlerts = sellerStore.getStockAlerts(sellerId);

  return (
    <SellerShell badgeCounts={{ orders: needsVerification }} stockAlerts={stockAlerts}>
      {children}
    </SellerShell>
  );
}
