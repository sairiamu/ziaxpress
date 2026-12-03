/**
 * @dev-page Dev showcase for seller shell. Exempt from i18n rule for fixture text.
 */
import { notFound } from "next/navigation";
import { SellerShell } from "@/components/shells/seller-shell";
import { SellerDemo } from "./seller-demo";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ loading?: string; empty?: string }>;
};

export const instant = false;

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function SellerShellDevPage({ params, searchParams }: Props) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  await params;
  const resolvedSearch = await searchParams;
  const isLoading = resolvedSearch.loading === "true";
  const isEmpty = resolvedSearch.empty === "true";

  return (
    <SellerShell badgeCounts={{ orders: 3 }}>
      <SellerDemo isLoading={isLoading} isEmpty={isEmpty} />
    </SellerShell>
  );
}
