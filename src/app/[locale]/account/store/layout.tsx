import { cookies } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";
import { SellerShell } from "@/components/shells/seller-shell";
import { sellerStore } from "@/dev/fixtures/seller/store";
import { requireFixtureSeller } from "@/lib/auth";
import { requireSeller as requireAuthenticatedSeller } from "@/server/auth/guards";
import { Skeleton } from "@/components/ui/skeleton";
import type { Locale } from "@/config/app";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export const metadata = {
  robots: { index: false, follow: false },
};

function SellerShellSkeleton() {
  return (
    <div className="bg-bg-page box-border grid h-dvh max-h-dvh w-screen grid-rows-[1fr] gap-2 overflow-hidden p-2 md:grid-cols-[auto_1fr]">
      {/* token-check-ignore: design spec sidebar width */}
      <aside className="bg-bg-steel border-border-subtle hidden h-full min-h-0 w-[184px] flex-col rounded-lg border p-2 md:flex" />
      <main className="bg-bg-panel border-border-subtle flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-lg border p-4">
        <Skeleton className="mb-4 h-8 w-64" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </main>
    </div>
  );
}

async function SellerShellLoader({ children, params }: Props) {
  await connection();
  const { locale } = await params;
  await requireAuthenticatedSeller(locale as Locale, "/account/store");

  const cookieStore = await cookies();
  const collapsedCookie = cookieStore.get("zia_seller_sidebar_collapsed")?.value;
  const initialCollapsed = collapsedCookie === "true";

  const sellerId = requireFixtureSeller();
  const orders = sellerStore.getOrders(sellerId);
  const needsVerification = orders.filter((o) => o.paymentStatus === "submitted").length;
  const stockAlerts = sellerStore.getStockAlerts(sellerId);

  return (
    <SellerShell
      badgeCounts={{ orders: needsVerification }}
      initialCollapsed={initialCollapsed}
      stockAlerts={stockAlerts}
    >
      {children}
    </SellerShell>
  );
}

export default function AccountStoreLayout({ children, params }: Props) {
  return (
    <Suspense fallback={<SellerShellSkeleton />}>
      <SellerShellLoader params={params}>{children}</SellerShellLoader>
    </Suspense>
  );
}
