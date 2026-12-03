import { notFound } from "next/navigation";
import { PageHeader } from "@/components/composites/page-header";
import { EmptyState } from "@/components/composites/empty-state";
import { Settings } from "@/components/icons";

type Props = {
  params: Promise<{ locale: string }>;
};

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function SellerSettingsPage({ params }: Props) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  await params;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Store Settings"
        description="Manage your store profile, operating hours, and notification preferences."
      />
      <EmptyState
        icon={<Settings className="h-6 w-6" />}
        title="Coming soon"
        description="Seller store settings and configuration will be available in a future phase."
      />
    </div>
  );
}
