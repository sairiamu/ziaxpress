"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useRouter, usePathname } from "@/i18n/navigation";
import { NativeSelect } from "@/components/ui/native-select";
import { SearchParamsState, toSearchString } from "../search-params";

export type ResultsToolbarProps = {
  searchParams: SearchParamsState;
  totalCount: number;
};

export function ResultsToolbar({ searchParams, totalCount }: ResultsToolbarProps) {
  const t = useTranslations("search");
  const router = useRouter();
  const pathname = usePathname();

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const sort = e.target.value as SearchParamsState["sort"];
    const queryStr = toSearchString(searchParams, { sort, resetPage: true });
    router.replace(`${pathname}${queryStr}`, { scroll: false });
  };

  const handleTabChange = (tab: "products" | "shops") => {
    const queryStr = toSearchString(searchParams, { tab, resetPage: true });
    router.replace(`${pathname}${queryStr}`, { scroll: false });
  };

  return (
    <div className="border-border-subtle flex flex-col gap-4 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
      {/* Tabs & Count */}
      <div className="flex items-center gap-4">
        <div className="bg-bg-steel flex rounded-full p-1">
          <button
            type="button"
            onClick={() => handleTabChange("products")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              searchParams.tab !== "shops"
                ? "bg-action-primary text-on-action-primary shadow-sm"
                : "text-text-on-steel hover:text-text-primary"
            }`}
          >
            {t("tabProducts")}
          </button>
          <button
            type="button"
            onClick={() => handleTabChange("shops")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              searchParams.tab === "shops"
                ? "bg-action-primary text-on-action-primary shadow-sm"
                : "text-text-on-steel hover:text-text-primary"
            }`}
          >
            {t("tabShops")}
          </button>
        </div>
        <span className="text-text-muted text-xs sm:text-sm">
          {t("resultCount", { count: totalCount })}
        </span>
      </div>

      {/* Sort Select */}
      <div className="flex items-center gap-2">
        <span className="text-text-muted text-xs whitespace-nowrap">{t("sort")}</span>
        <NativeSelect
          value={searchParams.sort || "newest"}
          onChange={handleSortChange}
          className="py-1 text-xs"
        >
          <option value="newest">{t("sortNewest")}</option>
          <option value="price_asc">{t("sortPriceAsc")}</option>
          <option value="price_desc">{t("sortPriceDesc")}</option>
        </NativeSelect>
      </div>
    </div>
  );
}
