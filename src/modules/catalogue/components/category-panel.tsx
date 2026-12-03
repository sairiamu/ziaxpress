"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { SearchParamsState, toSearchString } from "../search-params";

export type CategoryPanelProps = {
  categories: { slug: string; name: string; count?: number }[];
  searchParams: SearchParamsState;
};

export function CategoryPanel({ categories, searchParams }: CategoryPanelProps) {
  const t = useTranslations("filters");
  const pathname = usePathname();
  const currentCategory = searchParams.category;

  return (
    /* token-check-ignore: catalogue component exception */
    <div className="bg-bg-steel text-text-on-steel hidden w-64 shrink-0 rounded-2xl p-4 shadow-sm md:block">
      <h3 className="mb-3 text-sm font-bold tracking-tight uppercase opacity-90">
        {t("category")}
      </h3>
      <nav className="flex flex-col gap-1.5" aria-label="Categories">
        <Link
          href={`${pathname}${toSearchString(searchParams, { category: undefined, resetPage: true })}`}
          className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            !currentCategory
              ? "bg-action-primary text-on-action-primary font-bold shadow-sm"
              : "hover:bg-bg-steel-soft"
          }`}
        >
          <span>{t("allCategories")}</span>
        </Link>
        {categories.map((cat) => {
          const isSelected = currentCategory === cat.slug;
          const href = `${pathname}${toSearchString(searchParams, { category: cat.slug, resetPage: true })}`;
          return (
            <Link
              key={cat.slug}
              href={href}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isSelected
                  ? "bg-action-primary text-on-action-primary font-bold shadow-sm"
                  : "hover:bg-bg-steel-soft"
              }`}
            >
              <span>{cat.name}</span>
              {cat.count !== undefined && <span className="text-xs opacity-75">({cat.count})</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
