"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { routes } from "@/config/routes";
import { SearchBar } from "@/components/composites/search-bar";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ShoppingCart, Menu, Store, Settings, LogOut, Moon } from "@/components/icons";
import { logoutAction } from "@/server/auth/actions";

export type MarketplaceHeaderProps = {
  user?: { name: string; email?: string } | null;
  cartCount?: number;
  onSearch?: (query: string) => void;
};

export function MarketplaceHeader({
  user = null,
  cartCount = 0,
  onSearch,
}: MarketplaceHeaderProps) {
  const t = useTranslations("header");
  const tFooter = useTranslations("footer");
  const tTheme = useTranslations("theme");
  const locale = useLocale();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <>
      <a
        href="#main-content"
        className="focus:z-toast focus:bg-bg-panel focus:text-text-primary sr-only focus:not-sr-only focus:absolute focus:p-4"
      >
        {t("skipToContent")}
      </a>
      <header className="z-sticky border-border-subtle bg-bg-panel sticky top-0 border-b shadow-sm">
        <div className="mx-auto flex max-w-[var(--size-max-width)] flex-col px-4 sm:px-6">
          {/* Top Row: Logo, Search (desktop), Cart, Auth / User, Mobile Menu Button */}
          <div className="flex h-16 items-center justify-between gap-4">
            {/* Logo */}
            <Link
              href={routes.home()}
              className="text-text-primary focus:ring-focus-ring rounded-sm text-xl font-bold tracking-tight focus:ring-2 focus:outline-none"
            >
              <span translate="no">ZiaXpress</span>
            </Link>

            {/* Desktop Search */}
            <div className="mx-6 hidden max-w-md flex-1 md:flex">
              <SearchBar onSubmitQuery={(q) => onSearch?.(q)} />
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
              <div className="hidden lg:block">
                <LanguageSwitcher />
              </div>

              {/* Cart Button */}
              <Link
                href={routes.cart()}
                aria-label={`${t("cart")} with ${cartCount} items`}
                className="bg-action-primary text-on-action-primary hover:bg-action-primary-hover focus:ring-focus-ring relative inline-flex items-center justify-center rounded-full px-3.5 py-2 text-sm font-semibold transition-colors focus:ring-2 focus:outline-none"
              >
                <ShoppingCart className="mr-1.5 h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">{t("cart")}</span>
                {cartCount > 0 && (
                  <Badge
                    variant="count"
                    className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full p-0 text-xs font-bold"
                  >
                    {cartCount}
                  </Badge>
                )}
              </Link>

              {/* Auth state */}
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="focus:ring-focus-ring relative h-10 w-10 rounded-full p-0 focus:ring-2"
                    >
                      <Avatar>
                        <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>
                      <div className="text-text-primary font-semibold">{user.name}</div>
                      {user.email && (
                        <div className="text-text-muted text-xs" translate="no">
                          {user.email}
                        </div>
                      )}
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link
                        href={routes.seller.dashboard()}
                        className="flex cursor-pointer items-center gap-2"
                      >
                        <Store className="h-4 w-4" />
                        {t("sellerDashboard")}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link
                        href={routes.seller.settings()}
                        className="flex cursor-pointer items-center gap-2"
                      >
                        <Settings className="h-4 w-4" />
                        {t("settings")}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <div className="flex items-center justify-between px-2 py-1.5">
                      <span className="text-text-muted flex items-center gap-1.5 text-xs">
                        <Moon className="h-3.5 w-3.5" /> {tTheme("label")}
                      </span>
                      <ThemeToggle />
                    </div>
                    <DropdownMenuSeparator />
                    <form action={logoutAction}>
                      <input type="hidden" name="locale" value={locale} />
                      <DropdownMenuItem asChild>
                        <button
                          type="submit"
                          className="text-status-danger-fg focus:text-status-danger-fg flex w-full cursor-pointer items-center"
                        >
                          <LogOut className="mr-2 h-4 w-4" />
                          {t("logout")}
                        </button>
                      </DropdownMenuItem>
                    </form>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="hidden items-center gap-2 sm:flex">
                  <Link href={routes.login()}>
                    <Button variant="ghost" size="sm">
                      {t("login")}
                    </Button>
                  </Link>
                  <Link href={routes.register()}>
                    <Button variant="outline" size="sm">
                      {t("register")}
                    </Button>
                  </Link>
                  <Link href={routes.registerSeller()}>
                    <Button
                      size="sm"
                      className="bg-action-primary text-on-action-primary hover:bg-action-primary-hover font-semibold"
                    >
                      {t("sell")}
                    </Button>
                  </Link>
                </div>
              )}

              {/* Mobile menu trigger */}
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-2 md:hidden"
                    aria-label={t("openMenu")}
                  >
                    <Menu className="h-6 w-6" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="flex flex-col justify-between">
                  <SheetHeader>
                    <SheetTitle>{t("menu")}</SheetTitle>
                  </SheetHeader>
                  <div className="flex flex-1 flex-col gap-4 py-4">
                    <SearchBar
                      onSubmitQuery={(q) => {
                        onSearch?.(q);
                        setMobileMenuOpen(false);
                      }}
                    />
                    {user && (
                      <div className="border-border-subtle flex flex-col gap-2 border-b pb-4">
                        <div className="px-2">
                          <p className="text-text-primary text-sm font-semibold">{user.name}</p>
                          {user.email && (
                            <p className="text-text-muted text-xs" translate="no">
                              {user.email}
                            </p>
                          )}
                        </div>
                        <Link
                          href="/account"
                          onClick={() => setMobileMenuOpen(false)}
                          className="text-text-primary hover:bg-bg-raised rounded p-2 font-medium"
                        >
                          {t("account")}
                        </Link>
                        <form action={logoutAction}>
                          <input type="hidden" name="locale" value={locale} />
                          <Button
                            type="submit"
                            variant="ghost"
                            className="text-status-danger-fg w-full justify-start"
                          >
                            <LogOut className="mr-2 h-4 w-4" />
                            {t("logout")}
                          </Button>
                        </form>
                      </div>
                    )}
                    <nav className="flex flex-col gap-2" aria-label={t("mobileNavigationLabel")}>
                      <Link
                        href={routes.about()}
                        onClick={() => setMobileMenuOpen(false)}
                        className="text-text-primary hover:bg-bg-raised rounded p-2 font-medium"
                      >
                        {tFooter("about")}
                      </Link>
                      <Link
                        href={routes.help()}
                        onClick={() => setMobileMenuOpen(false)}
                        className="text-text-primary hover:bg-bg-raised rounded p-2 font-medium"
                      >
                        {tFooter("help")}
                      </Link>
                      <Link
                        href={routes.terms()}
                        onClick={() => setMobileMenuOpen(false)}
                        className="text-text-primary hover:bg-bg-raised rounded p-2 font-medium"
                      >
                        {tFooter("terms")}
                      </Link>
                      <Link
                        href={routes.privacy()}
                        onClick={() => setMobileMenuOpen(false)}
                        className="text-text-primary hover:bg-bg-raised rounded p-2 font-medium"
                      >
                        {tFooter("privacy")}
                      </Link>
                    </nav>
                    {!user && (
                      <div className="border-border-subtle flex flex-col gap-2 border-t pt-4">
                        <Link href={routes.login()} onClick={() => setMobileMenuOpen(false)}>
                          <Button variant="outline" className="w-full">
                            {t("login")}
                          </Button>
                        </Link>
                        <Link href={routes.register()} onClick={() => setMobileMenuOpen(false)}>
                          <Button variant="outline" className="w-full">
                            {t("register")}
                          </Button>
                        </Link>
                        <Link
                          href={routes.registerSeller()}
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          <Button className="bg-action-primary text-on-action-primary w-full">
                            {tFooter("sellOnZia")}
                          </Button>
                        </Link>
                      </div>
                    )}
                  </div>
                  <div className="border-border-subtle flex items-center justify-between border-t pt-4">
                    <LanguageSwitcher />
                    <ThemeToggle />
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>

          {/* Mobile Search Row */}
          <div className="pb-3 md:hidden">
            <SearchBar onSubmitQuery={(q) => onSearch?.(q)} />
          </div>
        </div>
      </header>
    </>
  );
}
