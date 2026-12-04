import { SellerShell } from "@/components/shells/seller-shell";
import { sellerStore } from "@/dev/fixtures/seller/store";
import { requireSeller } from "@/lib/auth";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function AccountStoreLayout({ children, params }: Props) {
  await params;
  const sellerId = requireSeller();
  const orders = sellerStore.getOrders(sellerId);
  const needsVerification = orders.filter((o) => o.paymentStatus === "submitted").length;

  return <SellerShell badgeCounts={{ orders: needsVerification }}>{children}</SellerShell>;
}
