"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { SearchBar } from "@/components/composites/search-bar";
import { ContactChannels } from "./contact-channels";

export type StoreHeaderProps = {
  name: string;
  location: string;
  productCount: number;
  callPhone?: string;
  whatsappPhone?: string;
  slug: string;
  onSearch?: (query: string) => void;
};

export function StoreHeader({
  name,
  location,
  productCount,
  callPhone,
  whatsappPhone,
  onSearch,
}: StoreHeaderProps) {
  const t = useTranslations("store");
  const initial = name.charAt(0).toUpperCase();

  return (
    /* token-check-ignore: catalogue component exception */
    <div className="bg-bg-steel text-text-on-steel rounded-3xl p-6 shadow-sm sm:p-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-5">
          <div className="bg-bg-steel-soft text-text-on-steel flex h-20 w-20 shrink-0 items-center justify-center rounded-full text-2xl font-bold shadow-sm">
            {initial}
          </div>
          <div className="space-y-1">
            <h1 className="text-text-on-steel text-2xl font-extrabold tracking-tight sm:text-3xl">
              {name}
            </h1>
            <p className="text-text-on-steel text-sm opacity-90">{location}</p>
            <p className="text-text-on-steel text-xs font-semibold opacity-80">
              {t("productCount", { count: productCount })}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <ContactChannels
            callPhone={callPhone}
            whatsappPhone={whatsappPhone}
            productTitle={name}
          />
          <div className="w-full sm:w-64">
            <SearchBar
              onSubmitQuery={onSearch || (() => {})}
              placeholder={t("searchPlaceholder")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
