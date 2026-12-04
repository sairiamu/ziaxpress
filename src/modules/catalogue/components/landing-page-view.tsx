"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter, usePathname } from "@/i18n/navigation";
import { SearchBar } from "@/components/composites/search-bar";
import { ProductCard } from "@/components/composites/product-card";
import { StoreCard } from "@/components/composites/store-card";
import { EmptyState } from "@/components/composites/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { NativeSelect } from "@/components/ui/native-select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { SlidersHorizontal, Check, Search, X, Store, Package, Menu } from "@/components/icons";
import { LanguageSwitcher } from "@/components/shells/language-switcher";
import { HeroCarousel } from "./hero-carousel";
import { FilterChips } from "./filter-chips";
import { SearchParamsState, toSearchString } from "../search-params";
import { FeaturedSlide, SearchResultsVM } from "../view-models";
import { getFixtureSuggestions } from "@/dev/fixture-query";
import { FixtureStore, FixtureProduct } from "@/dev/fixtures";

export type LandingPageViewProps = {
  carouselSlides: FeaturedSlide[];
  results: SearchResultsVM;
  searchParams: SearchParamsState;
  regions: string[];
  categories: { slug: string; name: string }[];
  brands: string[];
  signedIn?: boolean;
  user?: { name: string; email: string };
  devState?: "default" | "loading" | "empty" | "error";
};

function HeroSearchBar({
  defaultValue = "",
  onSubmitQuery,
  examples,
  searchLabel,
}: {
  defaultValue?: string;
  onSubmitQuery: (q: string) => void;
  examples: string[];
  searchLabel: string;
}) {
  const [value, setValue] = React.useState(defaultValue);
  const [isFocused, setIsFocused] = React.useState(false);
  const [exIdx, setExIdx] = React.useState(0);
  const [suggestions, setSuggestions] = React.useState<{
    shops: FixtureStore[];
    products: FixtureProduct[];
  }>({ shops: [], products: [] });
  const [highlightedIndex, setHighlightedIndex] = React.useState(-1);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Reduced motion
  const [reducedMotion] = React.useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );

  // Animated placeholder rotation
  React.useEffect(() => {
    if (reducedMotion || isFocused || value.trim() !== "" || examples.length === 0) return;
    const interval = setInterval(() => {
      setExIdx((prev) => (prev + 1) % examples.length);
    }, 2800);
    return () => clearInterval(interval);
  }, [reducedMotion, isFocused, value, examples]);

  // Debounced typeahead suggestions
  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (value.trim().length >= 2) {
        const res = getFixtureSuggestions(value);
        setSuggestions(res);
      } else {
        setSuggestions({ shops: [], products: [] });
      }
      setHighlightedIndex(-1);
    }, 150);
    return () => clearTimeout(timer);
  }, [value]);

  const totalSuggestions = suggestions.shops.length + suggestions.products.length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitQuery(value);
    setSuggestions({ shops: [], products: [] });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (totalSuggestions === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % totalSuggestions);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + totalSuggestions) % totalSuggestions);
    } else if (e.key === "Escape") {
      setSuggestions({ shops: [], products: [] });
    } else if (e.key === "Enter" && highlightedIndex >= 0) {
      e.preventDefault();
      const allItems = [
        ...suggestions.shops.map((s) => ({ type: "shop", slug: s.slug })),
        ...suggestions.products.map((p) => ({ type: "product", slug: p.slug })),
      ];
      const item = allItems[highlightedIndex];
      if (item) {
        if (item.type === "shop") {
          router.push(`/store/${item.slug}`);
        } else {
          router.push(`/p/${item.slug}`);
        }
      }
    }
  };

  const currentPlaceholder = examples[exIdx] || "Search...";

  return (
    <>
      {/* token-check-ignore */}
      <form role="search" onSubmit={handleSubmit} className="relative w-full">
        <label htmlFor="hero-search-input" className="sr-only">
          {searchLabel}
        </label>
        <div className="relative flex items-center">
          <span className="text-text-muted pointer-events-none absolute left-3">
            <Search className="h-4 w-4" aria-hidden="true" />
          </span>
          {/* Animated Placeholder Overlay */}
          {!isFocused && !value && (
            <div
              aria-hidden="true"
              className="text-text-muted pointer-events-none absolute right-20 left-9 truncate text-left text-xs transition-opacity duration-300 sm:text-sm"
            >
              {currentPlaceholder}
            </div>
          )}
          <input
            ref={inputRef}
            id="hero-search-input"
            type="search"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            onKeyDown={handleKeyDown}
            placeholder=""
            aria-controls="search-suggestions-listbox"
            aria-activedescendant={
              highlightedIndex >= 0 ? `suggestion-item-${highlightedIndex}` : undefined
            }
            className="bg-bg-panel text-text-primary placeholder:text-text-muted border-border-strong elevation-inset focus-visible:ring-focus-ring h-11 w-full rounded-full border pr-20 pl-9 text-left text-sm shadow-sm transition-colors focus-visible:ring-2 focus-visible:outline-none sm:h-12"
          />
          {value && (
            <button
              type="button"
              onClick={() => {
                setValue("");
                setSuggestions({ shops: [], products: [] });
              }}
              className="text-text-muted hover:text-text-primary absolute right-16 rounded-full p-1"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <Button
            type="submit"
            className="bg-action-primary text-on-action-primary hover:bg-action-primary-hover absolute right-1 h-9 rounded-full px-4 text-xs font-bold sm:text-sm"
          >
            {searchLabel}
          </Button>
        </div>

        {/* Typeahead Suggestions Dropdown */}
        {totalSuggestions > 0 && isFocused && (
          <div
            id="search-suggestions-listbox"
            role="listbox"
            className="bg-bg-panel border-border-subtle absolute top-full right-0 left-0 z-50 mt-2 max-h-80 overflow-y-auto rounded-xl border p-2 text-left shadow-xl"
          >
            {suggestions.shops.length > 0 && (
              <div className="mb-2">
                {/* token-check-ignore */}
                <div className="text-text-muted px-3 py-1 text-[10px] font-bold tracking-wider uppercase">
                  Maduka / Shops
                </div>
                {suggestions.shops.map((shop, sIdx) => {
                  const globalIdx = sIdx;
                  const isHighlighted = highlightedIndex === globalIdx;
                  return (
                    <Link
                      key={shop.id}
                      id={`suggestion-item-${globalIdx}`}
                      role="option"
                      aria-selected={isHighlighted}
                      href={`/store/${shop.slug}`}
                      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs sm:text-sm ${
                        isHighlighted
                          ? "bg-action-primary/10 text-action-primary font-bold"
                          : "hover:bg-bg-steel-soft"
                      }`}
                    >
                      <Store className="text-text-muted h-4 w-4 shrink-0" />
                      <div>
                        <div className="font-semibold">{shop.name}</div>
                        {/* token-check-ignore */}
                        <div className="text-text-muted text-[11px]">{shop.location}</div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            {suggestions.products.length > 0 && (
              <div>
                {/* token-check-ignore */}
                <div className="text-text-muted px-3 py-1 text-[10px] font-bold tracking-wider uppercase">
                  Bidhaa / Products
                </div>
                {suggestions.products.map((prod, pIdx) => {
                  const globalIdx = suggestions.shops.length + pIdx;
                  const isHighlighted = highlightedIndex === globalIdx;
                  return (
                    <Link
                      key={prod.id}
                      id={`suggestion-item-${globalIdx}`}
                      role="option"
                      aria-selected={isHighlighted}
                      href={`/p/${prod.slug}`}
                      className={`flex items-center justify-between rounded-lg px-3 py-2 text-xs sm:text-sm ${
                        isHighlighted
                          ? "bg-action-primary/10 text-action-primary font-bold"
                          : "hover:bg-bg-steel-soft"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Package className="text-text-muted h-4 w-4 shrink-0" />
                        <div>
                          <div className="font-semibold">{prod.title}</div>
                          {/* token-check-ignore */}
                          <div className="text-text-muted text-[11px]">{prod.storeName}</div>
                        </div>
                      </div>
                      <div className="text-xs font-bold">TSh {prod.price.toLocaleString()}</div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </form>
    </>
  );
}

export function LandingPageView({
  carouselSlides,
  results,
  searchParams,
  regions,
  categories,
  brands,
  signedIn = false,
  user,
  devState = "default",
}: LandingPageViewProps) {
  const tHeader = useTranslations("header");
  const tSearch = useTranslations("search");
  const tFilters = useTranslations("filters");
  const tHero = useTranslations("hero");
  const router = useRouter();
  const pathname = usePathname();

  // Show the compact bar only after the hero has left the viewport.
  const heroRef = React.useRef<HTMLElement>(null);
  const [isHeroVisible, setIsHeroVisible] = React.useState(true);

  React.useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsHeroVisible(entry.isIntersecting);
        }
      },
      { threshold: 0 }
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  // Sidebar open/collapse state for desktop
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [showAllBrands, setShowAllBrands] = React.useState(false);

  // Local filter states
  const [place, setPlace] = React.useState(searchParams.place || "");
  const [min, setMin] = React.useState(
    searchParams.min !== undefined ? String(searchParams.min) : ""
  );
  const [max, setMax] = React.useState(
    searchParams.max !== undefined ? String(searchParams.max) : ""
  );
  const [category, setCategory] = React.useState(searchParams.category || "");
  const [selectedBrands, setSelectedBrands] = React.useState<string[]>(
    searchParams.brand ? searchParams.brand.split(",") : []
  );
  const [condition, setCondition] = React.useState(searchParams.condition || "");
  const [instock, setInstock] = React.useState(Boolean(searchParams.instock));
  const [sort, setSort] = React.useState(searchParams.sort);

  const activeFilterCount =
    (searchParams.place ? 1 : 0) +
    (searchParams.min !== undefined || searchParams.max !== undefined ? 1 : 0) +
    (searchParams.category ? 1 : 0) +
    (searchParams.brand ? 1 : 0) +
    (searchParams.condition ? 1 : 0) +
    (searchParams.instock ? 1 : 0);

  const applyAllFilters = (overrides: Partial<SearchParamsState> = {}) => {
    const nextState: SearchParamsState = {
      ...searchParams,
      place: place || undefined,
      min: min ? parseInt(min, 10) : undefined,
      max: max ? parseInt(max, 10) : undefined,
      category: category || undefined,
      brand: selectedBrands.length > 0 ? selectedBrands.join(",") : undefined,
      condition: (condition as "new" | "used") || undefined,
      instock: instock ? true : undefined,
      sort,
      ...overrides,
    };
    const queryStr = toSearchString(nextState, { resetPage: true });
    router.replace(`${pathname}${queryStr}`, { scroll: false });
    setMobileSidebarOpen(false);
  };

  const resetAllFilters = () => {
    setPlace("");
    setMin("");
    setMax("");
    setCategory("");
    setSelectedBrands([]);
    setCondition("");
    setInstock(false);
    setSort("newest");
    const queryStr = toSearchString(searchParams, {
      place: undefined,
      min: undefined,
      max: undefined,
      category: undefined,
      brand: undefined,
      condition: undefined,
      instock: undefined,
      sort: "newest",
      resetPage: true,
    });
    router.replace(`${pathname}${queryStr}`, { scroll: false });
    setMobileSidebarOpen(false);
  };

  const handleSearchSubmit = (q: string) => {
    const queryStr = toSearchString(searchParams, { q: q || undefined, resetPage: true });
    router.replace(`${pathname}${queryStr}`, { scroll: false });
  };

  const handleTabChange = (tab: "products" | "shops") => {
    const queryStr = toSearchString(searchParams, { tab, resetPage: true });
    router.replace(`${pathname}${queryStr}`, { scroll: false });
  };

  const exampleQueries = [tHero("ex1"), tHero("ex2"), tHero("ex3"), tHero("ex4")];

  return (
    <div className="bg-bg-page text-text-primary flex min-h-screen flex-col">
      {/* SKIP LINK FOR ACCESSIBILITY */}
      <a
        href="#main-content"
        className="bg-action-primary text-on-action-primary sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:px-4 focus:py-2 focus:font-bold"
      >
        {tHeader("skipToContent")}
      </a>

      {/* SINGLE HEADER (Normal flow, height ~56-64px, not sticky) */}
      <header className="border-border-subtle bg-bg-panel border-b">
        <div className="mx-auto flex h-16 max-w-[var(--size-max-width)] items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="text-text-primary focus:ring-focus-ring rounded-sm text-xl font-bold tracking-tight focus:ring-2 focus:outline-none"
          >
            Zia<span className="text-action-primary">Xpress</span>
          </Link>

          <div className="flex items-center gap-3">
            <LanguageSwitcher />

            {!signedIn ? (
              <div className="hidden items-center gap-2 text-xs font-semibold sm:flex sm:text-sm">
                <Link href="/login" className="hover:underline">
                  {tHeader("login")}
                </Link>
                <span>|</span>
                <Link href="/register" className="hover:underline">
                  {tHeader("register")}
                </Link>
              </div>
            ) : (
              <span className="text-xs font-semibold sm:text-sm">{user?.name}</span>
            )}

            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="p-2 sm:hidden"
              aria-label={tHeader("openMenu")}
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            <Button
              asChild
              // token-check-ignore
              className="bg-action-primary text-on-action-primary hover:bg-action-primary-hover flex min-h-[44px] items-center justify-center rounded-full px-4 py-2 text-xs font-semibold shadow sm:text-sm"
            >
              <Link href="/account/store/dashboard">{tHeader("sell")}</Link>
            </Button>
          </div>
        </div>
      </header>

      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>{tHeader("menu")}</SheetTitle>
          </SheetHeader>
          <nav aria-label={tHeader("menu")} className="flex flex-col gap-3 p-4">
            {!signedIn ? (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:bg-bg-raised rounded px-3 py-2"
                >
                  {tHeader("login")}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:bg-bg-raised rounded px-3 py-2"
                >
                  {tHeader("register")}
                </Link>
              </>
            ) : (
              <span className="px-3 py-2 font-semibold">{user?.name}</span>
            )}
          </nav>
        </SheetContent>
      </Sheet>

      {/* STICKY COMPACT BAR (Appears when scrolled past hero) */}
      <div
        className={`bg-bg-panel/95 border-border-subtle fixed top-0 right-0 left-0 z-40 border-b backdrop-blur transition-all duration-200 ${
          isHeroVisible
            ? "pointer-events-none -translate-y-full opacity-0"
            : "translate-y-0 opacity-100"
        }`}
      >
        <div className="mx-auto flex max-w-[var(--size-max-width)] items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-text-primary text-lg font-extrabold tracking-tight">
              Zia<span className="text-action-primary">Xpress</span>
            </Link>
            <div className="min-w-0 flex-1 sm:max-w-md">
              <SearchBar
                onSubmitQuery={handleSearchSubmit}
                placeholder={tHeader("searchPlaceholder")}
                defaultValue={searchParams.q}
              />
            </div>
          </div>

          <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
            {/* Sidebar Toggle Button */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                if (window.innerWidth >= 1024) {
                  setSidebarOpen(!sidebarOpen);
                } else {
                  setMobileSidebarOpen(true);
                }
              }}
              aria-expanded={sidebarOpen || mobileSidebarOpen}
              aria-controls="filter-sidebar"
              aria-label="Toggle filters sidebar"
              className="bg-action-primary text-on-action-primary hover:bg-action-primary-hover relative gap-1.5 rounded-full font-bold"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span className="hidden sm:inline">{tFilters("title")}</span>
              {activeFilterCount > 0 && (
                <span className="bg-bg-page text-text-primary absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full text-xs font-extrabold shadow">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* HERO SECTION */}
      <section
        ref={heroRef}
        aria-label="Hero section"
        // token-check-ignore
        className="bg-bg-steel text-text-on-steel flex min-h-[calc(100svh-4rem)] items-center justify-center overflow-hidden py-4 pb-6"
      >
        {/* token-check-ignore: the shared hero container follows the specified 1100px maximum width */}
        <div className="mx-auto flex w-full max-w-[1100px] flex-col items-center px-4 text-center sm:px-6">
          <h1 className="mb-3 w-full text-lg leading-tight font-black tracking-tight whitespace-nowrap sm:text-xl">
            {tHero("h1")}
          </h1>

          <HeroCarousel slides={carouselSlides} />

          {/* Search Bar with Animated Placeholder & Typeahead */}
          <div className="mt-5 w-full">
            <HeroSearchBar
              defaultValue={searchParams.q}
              onSubmitQuery={handleSearchSubmit}
              examples={exampleQueries}
              searchLabel={tHeader("searchLabel")}
            />
          </div>

          {/* Chips Row */}
          <div className="mt-3 w-full overflow-x-auto">
            <FilterChips
              searchParams={searchParams}
              regions={regions}
              categories={categories}
              brands={brands}
            />
          </div>
        </div>
      </section>

      {/* BROWSE SECTION */}
      <main
        id="main-content"
        className="mx-auto w-full max-w-[var(--size-max-width)] flex-1 scroll-mt-16 px-4 py-8 sm:px-6"
      >
        {devState === "error" ? (
          <div className="space-y-4 py-16 text-center">
            <h2 className="text-xl font-bold">Failed to load marketplace data</h2>
            <p className="text-text-muted text-sm">Please check your connection and try again.</p>
            <Button
              onClick={() => window.location.reload()}
              className="bg-action-primary text-on-action-primary"
            >
              Retry
            </Button>
          </div>
        ) : (
          <div className="flex gap-8">
            {/* Desktop Sidebar / Filter Column */}
            <aside
              id="filter-sidebar"
              className={`hidden shrink-0 transition-all duration-300 lg:block ${
                // token-check-ignore
                sidebarOpen ? "w-[260px] opacity-100" : "w-0 overflow-hidden opacity-0"
              }`}
            >
              {/* token-check-ignore: sidebar width */}
              <div className="bg-bg-panel border-border-subtle sticky top-20 max-h-[calc(100svh-6rem)] space-y-6 overflow-y-auto rounded-xl border p-5 shadow-sm">
                {/* Place Filter */}
                <div className="space-y-2">
                  <Label htmlFor="sidebar-place" className="text-xs font-semibold">
                    {tFilters("place")}
                  </Label>
                  <NativeSelect
                    id="sidebar-place"
                    value={place}
                    onChange={(e) => setPlace(e.target.value)}
                  >
                    <option value="">{tFilters("allPlaces")}</option>
                    {regions.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </NativeSelect>
                </div>

                {/* Price Range Filter */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">{tFilters("price")}</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="text"
                      inputMode="numeric"
                      placeholder={tFilters("min")}
                      value={min}
                      onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))}
                    />
                    <span className="text-text-muted">-</span>
                    <Input
                      type="text"
                      inputMode="numeric"
                      placeholder={tFilters("max")}
                      value={max}
                      onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))}
                    />
                  </div>
                </div>

                {/* Category Filter */}
                {categories.length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">{tFilters("category")}</Label>
                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => setCategory("")}
                        className={`flex items-center justify-between rounded p-1.5 text-left text-xs ${
                          !category
                            ? "bg-action-primary text-on-action-primary font-bold"
                            : "hover:bg-bg-steel-soft"
                        }`}
                      >
                        <span>{tFilters("allCategories")}</span>
                        {!category && <Check className="h-3.5 w-3.5" />}
                      </button>
                      {categories.map((c) => (
                        <button
                          key={c.slug}
                          type="button"
                          onClick={() => setCategory(c.slug)}
                          className={`flex items-center justify-between rounded p-1.5 text-left text-xs ${
                            category === c.slug
                              ? "bg-action-primary text-on-action-primary font-bold"
                              : "hover:bg-bg-steel-soft"
                          }`}
                        >
                          <span>{c.name}</span>
                          {category === c.slug && <Check className="h-3.5 w-3.5" />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Brand Filter */}
                {brands.length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">{tFilters("brand")}</Label>
                    <div className="flex flex-col gap-1">
                      {brands.slice(0, showAllBrands ? brands.length : 6).map((b) => {
                        const checked = selectedBrands.includes(b);
                        return (
                          <label key={b} className="flex cursor-pointer items-center gap-2 text-xs">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                if (e.target.checked) setSelectedBrands([...selectedBrands, b]);
                                else setSelectedBrands(selectedBrands.filter((item) => item !== b));
                              }}
                              className="border-border-subtle rounded"
                            />
                            <span>{b}</span>
                          </label>
                        );
                      })}
                    </div>
                    {brands.length > 6 && (
                      <button
                        type="button"
                        className="text-link text-left text-xs font-semibold hover:underline"
                        onClick={() => setShowAllBrands((visible) => !visible)}
                      >
                        {showAllBrands ? tFilters("showLess") : tFilters("showMore")}
                      </button>
                    )}
                  </div>
                )}

                {/* Condition Filter */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Condition</Label>
                  <NativeSelect value={condition} onChange={(e) => setCondition(e.target.value)}>
                    <option value="">All conditions</option>
                    <option value="new">New</option>
                    <option value="used">Used</option>
                  </NativeSelect>
                </div>

                {/* In Stock Only Toggle */}
                <div className="flex items-center justify-between pt-2">
                  <Label htmlFor="instock-toggle" className="cursor-pointer text-xs font-semibold">
                    In stock only
                  </Label>
                  <input
                    id="instock-toggle"
                    type="checkbox"
                    checked={instock}
                    onChange={(e) => setInstock(e.target.checked)}
                    className="border-border-subtle h-4 w-4 rounded"
                  />
                </div>

                {/* Sort */}
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">{tSearch("sort")}</Label>
                  <NativeSelect
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SearchParamsState["sort"])}
                  >
                    <option value="newest">{tSearch("sortNewest")}</option>
                    <option value="price_asc">{tSearch("sortPriceAsc")}</option>
                    <option value="price_desc">{tSearch("sortPriceDesc")}</option>
                  </NativeSelect>
                </div>

                <Button
                  onClick={() => applyAllFilters()}
                  className="bg-action-primary text-on-action-primary hover:bg-action-primary-hover w-full rounded-full font-bold shadow-sm"
                >
                  {tFilters("apply")}
                </Button>
              </div>
            </aside>

            {/* Mobile Sheet for Sidebar */}
            <Sheet open={mobileSidebarOpen} onOpenChange={setMobileSidebarOpen}>
              {/* token-check-ignore: max height */}
              <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>{tFilters("title")}</SheetTitle>
                </SheetHeader>
                <div className="space-y-6 p-4">
                  <div className="space-y-2">
                    <Label htmlFor="sheet-place">{tFilters("place")}</Label>
                    <NativeSelect
                      id="sheet-place"
                      value={place}
                      onChange={(e) => setPlace(e.target.value)}
                    >
                      <option value="">{tFilters("allPlaces")}</option>
                      {regions.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </NativeSelect>
                  </div>

                  <div className="space-y-2">
                    <Label>{tFilters("price")}</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="text"
                        inputMode="numeric"
                        placeholder={tFilters("min")}
                        value={min}
                        onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))}
                      />
                      <span>-</span>
                      <Input
                        type="text"
                        inputMode="numeric"
                        placeholder={tFilters("max")}
                        value={max}
                        onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>{tFilters("category")}</Label>
                    <NativeSelect value={category} onChange={(e) => setCategory(e.target.value)}>
                      <option value="">{tFilters("allCategories")}</option>
                      {categories.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </NativeSelect>
                  </div>

                  <div className="space-y-2">
                    <Label>Sort</Label>
                    <NativeSelect
                      value={sort}
                      onChange={(e) => setSort(e.target.value as SearchParamsState["sort"])}
                    >
                      <option value="newest">{tSearch("sortNewest")}</option>
                      <option value="price_asc">{tSearch("sortPriceAsc")}</option>
                      <option value="price_desc">{tSearch("sortPriceDesc")}</option>
                    </NativeSelect>
                  </div>

                  <div className="border-border-subtle flex items-center justify-between border-t pt-4">
                    <Button variant="outline" onClick={resetAllFilters} size="sm">
                      {tFilters("reset")}
                    </Button>
                    <Button
                      onClick={() => applyAllFilters()}
                      size="sm"
                      className="bg-action-primary text-on-action-primary"
                    >
                      {tFilters("apply")}
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            {/* Main Content Area */}
            <div className="flex-1 space-y-6">
              {/* Toolbar: Tabs (Products | Shops), Result Count, Sort */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTabChange("products")}
                    className={`rounded-full px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                      results.tab === "products"
                        ? "bg-action-primary text-on-action-primary shadow"
                        : "bg-bg-panel text-text-muted hover:bg-bg-steel-soft"
                    }`}
                  >
                    {tSearch("tabProducts")} ({results.totalCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTabChange("shops")}
                    className={`rounded-full px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
                      results.tab === "shops"
                        ? "bg-action-primary text-on-action-primary shadow"
                        : "bg-bg-panel text-text-muted hover:bg-bg-steel-soft"
                    }`}
                  >
                    {tSearch("tabShops")} ({results.shops.length})
                  </button>
                </div>

                <div className="text-text-muted text-xs sm:text-sm">
                  {tSearch("resultCount", { count: results.totalCount })}
                </div>
              </div>

              {/* Grid View */}
              {devState === "loading" ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="space-y-3 rounded-xl border p-4">
                      <Skeleton className="h-40 w-full rounded-lg" />
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                  ))}
                </div>
              ) : results.tab === "shops" ? (
                results.shops.length > 0 ? (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                    {results.shops.map((shop) => (
                      <StoreCard
                        key={shop.id}
                        name={shop.name}
                        location={shop.location}
                        productCount={shop.productCount}
                        href={`/store/${shop.slug}`}
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title={tSearch("noResultsTitle")}
                    description={tSearch("noResultsHint")}
                    action={
                      <Button
                        onClick={resetAllFilters}
                        className="bg-action-primary text-on-action-primary"
                      >
                        Clear filters
                      </Button>
                    }
                  />
                )
              ) : results.products.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                  {results.products.map((p) => (
                    <ProductCard
                      key={p.id}
                      title={p.title}
                      price={p.price}
                      isPriceFrom={p.isPriceFrom}
                      storeName={p.storeName}
                      href={`/p/${p.slug}`}
                      action={p.action}
                      actionLabel={p.actionLabel}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  title={tSearch("noResultsTitle")}
                  description={tSearch("noResultsHint")}
                  action={
                    <Button
                      onClick={resetAllFilters}
                      className="bg-action-primary text-on-action-primary"
                    >
                      Clear filters
                    </Button>
                  }
                />
              )}

              {/* Pagination */}
              {results.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-6">
                  {Array.from({ length: results.totalPages }).map((_, i) => {
                    const pageNum = i + 1;
                    const isCurrent = pageNum === results.page;
                    const queryStr = toSearchString(searchParams, { page: pageNum });
                    return (
                      <Link
                        key={pageNum}
                        href={`${pathname}${queryStr}`}
                        className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-all ${
                          isCurrent
                            ? "bg-action-primary text-on-action-primary shadow"
                            : "bg-bg-panel text-text-primary hover:bg-bg-steel-soft border-border-subtle border"
                        }`}
                      >
                        {pageNum}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
