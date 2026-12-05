import { cookies } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";
import { SellerShell } from "@/components/shells/seller-shell";
import { sellerStore } from "@/dev/fixtures/seller/store";
import { requireFixtureSeller } from "@/lib/auth";
import { requireSeller as requireAuthenticatedSeller } from "@/server/auth/guards";
import { Skeleton } from "@/components/ui/skeleton";
import type { Locale } from "@/config/app";
import { SellerGuardScreen } from "@/modules/seller/seller-guard-screen";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export const metadata = {
  robots: { index: false, follow: false },
};

function SellerAccessFallback() {
  return (
    <div className="bg-bg-page flex min-h-dvh items-center justify-center px-4 py-8">
      <div className="bg-bg-panel border-border-subtle w-full max-w-5xl space-y-4 rounded-xl border p-6 shadow-sm">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
      </div>
    </div>
  );
}

async function SellerShellLoader({ children, params }: Props) {
  await connection();
  const { locale } = await params;
  const sellerAccess = await requireAuthenticatedSeller(locale as Locale, "/account/store");
  if (sellerAccess.kind !== "allowed") {
    return <SellerGuardScreen locale={locale as Locale} kind={sellerAccess.kind} />;
  }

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
    <Suspense fallback={<SellerAccessFallback />}>
      <SellerShellLoader params={params}>{children}</SellerShellLoader>
    </Suspense>
  );
}
