"use client";

import * as React from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { sellerNavItems } from "@/config/seller-nav";
import { routes } from "@/config/routes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ChevronsLeft, ChevronsRight, Menu, Wallet, Settings } from "@/components/icons";
import { StockAlertItem } from "@/dev/fixtures/seller/store";
import { StockNotificationsSheet } from "@/modules/seller/products/stock-notifications-sheet";

export type SellerShellProps = {
  children: React.ReactNode;
  badgeCounts?: Record<string, number>;
  initialCollapsed?: boolean;
  className?: string;
  stockAlerts?: StockAlertItem[];
};

export function SellerShell({
  children,
  badgeCounts = {},
  initialCollapsed = false,
  className,
  stockAlerts = [],
}: SellerShellProps) {
  const [collapsed, setCollapsed] = React.useState<boolean>(initialCollapsed);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    document.cookie = `zia_seller_sidebar_collapsed=${next}; path=/; max-age=31536000`;
  };

  const [moreSheetOpen, setMoreSheetOpen] = React.useState(false);
  const pathname = usePathname() || "";

  const mainItems = sellerNavItems.filter((item) => item.section === "main");
  const footerItem = sellerNavItems.find((item) => item.key === "settings");

  return (
    <div
      className={cn(
        "bg-bg-page text-text-primary box-border grid h-dvh max-h-dvh w-screen grid-rows-[1fr] gap-2 overflow-hidden p-2 md:grid-cols-[auto_1fr]",
        className
      )}
    >
      {/* Desktop Sidebar (Fixed height, h-full min-h-0, never scrolls with page) */}
      <aside
        className={cn(
          "bg-bg-steel border-border-subtle elevation-raised hidden h-full min-h-0 flex-col justify-between rounded-lg border p-2 transition-all duration-300 md:flex",
          // token-check-ignore: design spec sidebar widths (184px / 52px)
          collapsed ? "w-[52px]" : "w-[184px]"
        )}
      >
        <div className="flex h-full min-h-0 flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            {!collapsed && (
              <Link
                href={routes.seller.dashboard()}
                className="text-text-on-steel truncate text-sm font-bold tracking-tight"
              >
                Seller Hub
              </Link>
            )}
          </div>

          {/* Sidebar Nav (scrolls inside sidebar only if overflowing) */}
          <nav
            className="scrollbar-hidden flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto pr-0.5"
            aria-label="Seller navigation"
          >
            {mainItems.map((item) => {
              const isActive = pathname.startsWith(item.href);
              const count = badgeCounts[item.key] || 0;
              const Icon = item.icon;

              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    // token-check-ignore: design spec nav item dimensions (36px height, 18px icon, 13px label)
                    "focus:ring-focus-ring relative flex h-[36px] items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium transition-colors focus:ring-2 focus:outline-none",
                    isActive
                      ? "bg-bg-panel text-text-primary font-semibold shadow-sm"
                      : "text-text-on-steel hover:bg-bg-steel-soft hover:text-text-primary"
                  )}
                  title={collapsed ? item.key : undefined}
                >
                  {/* token-check-ignore: design spec icon size */}
                  <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                  {!collapsed && (
                    /* token-check-ignore: design spec label font size */
                    <span className="flex-1 truncate text-[13px] font-medium">
                      {item.key.charAt(0).toUpperCase() + item.key.slice(1)}
                    </span>
                  )}
                  {!collapsed && count > 0 && (
                    <Badge variant="solid-danger" className="h-4 px-1 text-xs">
                      {count}
                    </Badge>
                  )}
                  {collapsed && count > 0 && (
                    <span className="bg-status-danger-fg absolute top-1 right-1 h-2 w-2 rounded-full" />
                  )}
                  {collapsed && <span className="sr-only">{item.key}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom area: Collapse toggle right above Settings, then Settings pinned at bottom */}
        <div className="border-border-strong/20 flex shrink-0 flex-col gap-1 border-t pt-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleCollapsed}
            // token-check-ignore: design spec action item dimensions (36px height)
            className="text-text-on-steel hover:bg-bg-steel-soft h-[36px] w-full justify-start gap-2 px-2 text-xs"
            aria-label={collapsed ? "Expand menu" : "Collapse menu"}
          >
            {collapsed ? (
              /* token-check-ignore: design spec icon size */
              <ChevronsRight className="h-[18px] w-[18px] shrink-0" />
            ) : (
              /* token-check-ignore: design spec icon size */
              <ChevronsLeft className="h-[18px] w-[18px] shrink-0" />
            )}
            {/* token-check-ignore: design spec label font size */}
            {!collapsed && <span className="text-[13px]">Collapse</span>}
          </Button>

          {footerItem &&
            (() => {
              const isActive = pathname.startsWith(footerItem.href);
              const Icon = footerItem.icon;
              return (
                <Link
                  href={footerItem.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    // token-check-ignore: design spec nav item dimensions (36px height)
                    "focus:ring-focus-ring relative flex h-[36px] items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium transition-colors focus:ring-2 focus:outline-none",
                    isActive
                      ? "bg-bg-panel text-text-primary font-semibold shadow-sm"
                      : "text-text-on-steel hover:bg-bg-steel-soft hover:text-text-primary"
                  )}
                  title={collapsed ? "Settings" : undefined}
                >
                  {/* token-check-ignore: design spec icon size */}
                  <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                  {/* token-check-ignore: design spec label font size */}
                  {!collapsed && <span className="text-[13px] font-medium">Settings</span>}
                  {collapsed && <span className="sr-only">Settings</span>}
                </Link>
              );
            })()}
        </div>
      </aside>

      {/* Main Content Container with Single Inner Scroller */}
      <main
        id="main-content"
        className="bg-bg-panel border-border-subtle elevation-raised flex h-full min-h-0 flex-1 flex-col overflow-hidden rounded-lg border pb-[var(--size-bottom-nav)] md:pb-0"
      >
        <div className="border-border-subtle flex shrink-0 items-center justify-between border-b px-4 py-2 md:px-5">
          <div className="text-text-muted text-xs font-medium">Seller Workspace</div>
          <div className="flex items-center gap-2">
            <StockNotificationsSheet alerts={stockAlerts} />
          </div>
        </div>
        <div className="scrollbar-hidden flex h-full min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain scroll-smooth p-4 sm:p-5">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile seller navigation"
        className="z-sticky bg-bg-panel border-border-subtle fixed right-0 bottom-0 left-0 flex h-[var(--size-bottom-nav)] items-center justify-around border-t px-2 pb-[env(safe-area-inset-bottom)] shadow-lg md:hidden"
      >
        {mainItems.slice(0, 4).map((item) => {
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.key}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "focus:ring-focus-ring flex min-h-11 flex-1 flex-col items-center justify-center py-1 text-xs font-medium transition-colors focus:ring-2 focus:outline-none",
                isActive
                  ? "text-action-primary font-bold"
                  : "text-text-muted hover:text-text-primary"
              )}
            >
              {/* token-check-ignore: mobile navigation icon size */}
              <Icon className="mb-0.5 h-[18px] w-[18px]" aria-hidden="true" />
              <span>{item.key.charAt(0).toUpperCase() + item.key.slice(1)}</span>
            </Link>
          );
        })}

        {/* More Tab Opening Sheet */}
        <Sheet open={moreSheetOpen} onOpenChange={setMoreSheetOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              className="text-text-muted hover:text-text-primary focus:ring-focus-ring flex min-h-11 flex-1 flex-col items-center justify-center py-1 text-xs font-medium focus:ring-2 focus:outline-none"
            >
              {/* token-check-ignore: mobile navigation icon size */}
              <Menu className="mb-0.5 h-[18px] w-[18px]" aria-hidden="true" />
              <span>More</span>
            </button>
          </SheetTrigger>
          <SheetContent side="bottom" className="rounded-t-xl pb-8">
            <SheetHeader className="mb-3">
              <SheetTitle className="text-base">More Seller Options</SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-2.5">
              <Link
                href={routes.seller.payments()}
                onClick={() => setMoreSheetOpen(false)}
                className="bg-bg-raised text-text-primary flex min-h-11 items-center gap-3 rounded-md p-2.5 text-sm font-medium"
              >
                {/* token-check-ignore: icon size */}
                <Wallet className="text-action-primary h-[18px] w-[18px]" />
                Payments
              </Link>
              <Link
                href={routes.seller.settings()}
                onClick={() => setMoreSheetOpen(false)}
                className="bg-bg-raised text-text-primary flex min-h-11 items-center gap-3 rounded-md p-2.5 text-sm font-medium"
              >
                {/* token-check-ignore: icon size */}
                <Settings className="text-action-primary h-[18px] w-[18px]" />
                Settings
              </Link>
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </div>
  );
}
