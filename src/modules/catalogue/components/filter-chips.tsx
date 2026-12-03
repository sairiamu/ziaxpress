"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useRouter, usePathname } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { NativeSelect } from "@/components/ui/native-select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SlidersHorizontal, X, Check } from "@/components/icons";
import { SearchParamsState, toSearchString } from "../search-params";

export type FilterChipsProps = {
  searchParams: SearchParamsState;
  regions?: string[];
  categories?: { slug: string; name: string }[];
  brands?: string[];
};

export function FilterChips({
  searchParams,
  regions = [],
  categories = [],
  brands = [],
}: FilterChipsProps) {
  const t = useTranslations("filters");
  const router = useRouter();
  const pathname = usePathname();

  const [open, setOpen] = React.useState(false);

  // Local state for filter modal/popover
  const [place, setPlace] = React.useState(searchParams.place || "");
  const [min, setMin] = React.useState(
    searchParams.min !== undefined ? String(searchParams.min) : ""
  );
  const [max, setMax] = React.useState(
    searchParams.max !== undefined ? String(searchParams.max) : ""
  );
  const [category, setCategory] = React.useState(searchParams.category || "");
  const [brand, setBrand] = React.useState(searchParams.brand || "");

  const hasActiveFilters = Boolean(
    searchParams.place ||
    searchParams.min !== undefined ||
    searchParams.max !== undefined ||
    searchParams.category ||
    searchParams.brand
  );

  const applyFilters = (overrides: Partial<SearchParamsState> = {}) => {
    const nextState: SearchParamsState = {
      ...searchParams,
      place: place || undefined,
      min: min ? parseInt(min, 10) : undefined,
      max: max ? parseInt(max, 10) : undefined,
      category: category || undefined,
      brand: brand || undefined,
      ...overrides,
    };
    const queryStr = toSearchString(nextState, { resetPage: true });
    router.replace(`${pathname}${queryStr}`, { scroll: false });
    setOpen(false);
  };

  const clearAll = () => {
    setPlace("");
    setMin("");
    setMax("");
    setCategory("");
    setBrand("");
    const queryStr = toSearchString(searchParams, {
      place: undefined,
      min: undefined,
      max: undefined,
      category: undefined,
      brand: undefined,
      resetPage: true,
    });
    router.replace(`${pathname}${queryStr}`, { scroll: false });
    setOpen(false);
  };

  const removeFilter = (key: keyof SearchParamsState) => {
    const nextState = { ...searchParams, [key]: undefined };
    const queryStr = toSearchString(nextState, { resetPage: true });
    router.replace(`${pathname}${queryStr}`, { scroll: false });
  };

  const filterContent = (
    <div className="space-y-6 p-4">
      <div className="space-y-2">
        <Label htmlFor="filter-place">{t("place")}</Label>
        <NativeSelect id="filter-place" value={place} onChange={(e) => setPlace(e.target.value)}>
          <option value="">{t("allPlaces")}</option>
          {regions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </NativeSelect>
      </div>

      <div className="space-y-2">
        <Label>{t("price")}</Label>
        <div className="flex items-center gap-2">
          <Input
            type="text"
            inputMode="numeric"
            placeholder={t("min")}
            value={min}
            onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))}
          />
          <span className="text-text-muted">-</span>
          <Input
            type="text"
            inputMode="numeric"
            placeholder={t("max")}
            value={max}
            onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))}
          />
        </div>
      </div>

      {categories.length > 0 && (
        <div className="space-y-2">
          <Label>{t("category")}</Label>
          <div className="flex max-h-40 flex-col gap-1.5 overflow-y-auto">
            <button
              type="button"
              onClick={() => setCategory("")}
              className={`flex items-center justify-between rounded p-2 text-left text-sm ${
                !category
                  ? "bg-action-primary text-on-action-primary font-semibold"
                  : "hover:bg-bg-steel-soft"
              }`}
            >
              <span>{t("allCategories")}</span>
              {!category && <Check className="h-4 w-4" />}
            </button>
            {categories.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => setCategory(c.slug)}
                className={`flex items-center justify-between rounded p-2 text-left text-sm ${
                  category === c.slug
                    ? "bg-action-primary text-on-action-primary font-semibold"
                    : "hover:bg-bg-steel-soft"
                }`}
              >
                <span>{c.name}</span>
                {category === c.slug && <Check className="h-4 w-4" />}
              </button>
            ))}
          </div>
        </div>
      )}

      {brands.length > 0 && (
        <div className="space-y-2">
          <Label>{t("brand")}</Label>
          <div className="flex max-h-32 flex-col gap-1.5 overflow-y-auto">
            <button
              type="button"
              onClick={() => setBrand("")}
              className={`flex items-center justify-between rounded p-2 text-left text-sm ${
                !brand
                  ? "bg-action-primary text-on-action-primary font-semibold"
                  : "hover:bg-bg-steel-soft"
              }`}
            >
              <span>{t("allBrands")}</span>
              {!brand && <Check className="h-4 w-4" />}
            </button>
            {brands.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBrand(b)}
                className={`flex items-center justify-between rounded p-2 text-left text-sm ${
                  brand === b
                    ? "bg-action-primary text-on-action-primary font-semibold"
                    : "hover:bg-bg-steel-soft"
                }`}
              >
                <span>{b}</span>
                {brand === b && <Check className="h-4 w-4" />}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="border-border-subtle flex items-center justify-between border-t pt-4">
        <Button variant="outline" onClick={clearAll} size="sm">
          {t("reset")}
        </Button>
        <Button
          onClick={() => applyFilters()}
          size="sm"
          className="bg-action-primary text-on-action-primary"
        >
          {t("apply")}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="no-scrollbar flex items-center gap-2 overflow-x-auto py-2">
      {/* Filter trigger button */}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className={`shrink-0 gap-1.5 rounded-full ${hasActiveFilters ? "border-action-primary text-action-primary" : ""}`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{t("title")}</span>
            {hasActiveFilters && (
              <span className="bg-action-primary text-on-action-primary flex h-4 w-4 items-center justify-center rounded-full text-xs font-bold">
                !
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="hidden w-80 p-0 md:block">
          {filterContent}
        </PopoverContent>
      </Popover>

      {/* Mobile Sheet for filters */}
      <div className="md:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className={`shrink-0 gap-1.5 rounded-full ${hasActiveFilters ? "border-action-primary text-action-primary" : ""}`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{t("title")}</span>
            </Button>
          </SheetTrigger>
          {/* token-check-ignore: max height */}
          <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
            <SheetHeader>
              <SheetTitle>{t("title")}</SheetTitle>
            </SheetHeader>
            {filterContent}
          </SheetContent>
        </Sheet>
      </div>

      {/* Active Filter Chips */}
      {searchParams.place && (
        <div className="bg-bg-steel text-text-on-steel flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium">
          <span>{searchParams.place}</span>
          <button
            type="button"
            onClick={() => removeFilter("place")}
            aria-label={t("remove", { name: t("place") })}
            className="hover:opacity-75"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {(searchParams.min !== undefined || searchParams.max !== undefined) && (
        <div className="bg-bg-steel text-text-on-steel flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium">
          <span>
            {searchParams.min !== undefined ? `TSh ${searchParams.min}` : "0"} -{" "}
            {searchParams.max !== undefined ? `TSh ${searchParams.max}` : "∞"}
          </span>
          <button
            type="button"
            onClick={() => {
              const next = { ...searchParams, min: undefined, max: undefined };
              router.replace(`${pathname}${toSearchString(next, { resetPage: true })}`, {
                scroll: false,
              });
            }}
            aria-label={t("remove", { name: t("price") })}
            className="hover:opacity-75"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {searchParams.category && (
        <div className="bg-bg-steel text-text-on-steel flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium">
          <span>{searchParams.category}</span>
          <button
            type="button"
            onClick={() => removeFilter("category")}
            aria-label={t("remove", { name: t("category") })}
            className="hover:opacity-75"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {searchParams.brand && (
        <div className="bg-bg-steel text-text-on-steel flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium">
          <span>{searchParams.brand}</span>
          <button
            type="button"
            onClick={() => removeFilter("brand")}
            aria-label={t("remove", { name: t("brand") })}
            className="hover:opacity-75"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearAll}
          className="text-link shrink-0 px-2 text-xs font-semibold hover:underline"
        >
          {t("clearAll")}
        </button>
      )}
    </div>
  );
}
