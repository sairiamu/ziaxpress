"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import { PageHeader } from "@/components/composites/page-header";
import { EmptyState } from "@/components/composites/empty-state";
import { Button } from "@/components/ui/button";
import { Package } from "@/components/icons";

export default function SellerNewProductPage() {
  const t = useTranslations("sellerNewProduct");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t("title")} description={t("description")} />
      <EmptyState
        icon={<Package className="h-6 w-6" />}
        title={t("title")}
        description={t("notAvailable")}
        action={
          <Button asChild variant="outline">
            <Link href={routes.seller.products()}>Back to Products</Link>
          </Button>
        }
      />
    </div>
  );
}
