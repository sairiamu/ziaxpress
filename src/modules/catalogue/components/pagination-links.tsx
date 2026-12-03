import * as React from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { SearchParamsState, toSearchString } from "../search-params";

export type PaginationLinksProps = {
  searchParams: SearchParamsState;
  totalPages: number;
};

export function PaginationLinks({ searchParams, totalPages }: PaginationLinksProps) {
  const t = useTranslations("table");
  const pathname = usePathname();
  const currentPage = searchParams.page || 1;

  if (totalPages <= 1) return null;

  const prevHref = `${pathname}${toSearchString(searchParams, { page: Math.max(1, currentPage - 1) })}`;
  const nextHref = `${pathname}${toSearchString(searchParams, { page: Math.min(totalPages, currentPage + 1) })}`;

  return (
    <nav className="flex items-center justify-between pt-8" aria-label="Pagination">
      <Link href={prevHref} aria-disabled={currentPage <= 1}>
        <Button variant="outline" size="sm" disabled={currentPage <= 1}>
          {t("previous")}
        </Button>
      </Link>
      <span className="text-text-muted text-xs font-medium sm:text-sm">
        {t("page", { current: currentPage, total: totalPages })}
      </span>
      <Link href={nextHref} aria-disabled={currentPage >= totalPages}>
        <Button variant="outline" size="sm" disabled={currentPage >= totalPages}>
          {t("next")}
        </Button>
      </Link>
    </nav>
  );
}
