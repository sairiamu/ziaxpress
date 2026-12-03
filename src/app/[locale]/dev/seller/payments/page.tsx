import { notFound } from "next/navigation";
import { PageHeader } from "@/components/composites/page-header";
import { EmptyState } from "@/components/composites/empty-state";
import { Wallet } from "@/components/icons";

type Props = {
  params: Promise<{ locale: string }>;
};

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function SellerPaymentsPage({ params }: Props) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  await params;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Payments & Instructions"
        description="Configure manual mobile money and bank transfer payment accounts."
      />
      <EmptyState
        icon={<Wallet className="h-6 w-6" />}
        title="Coming soon"
        description="Payment verification queue and payout instructions will be available in a future phase."
      />
    </div>
  );
}
