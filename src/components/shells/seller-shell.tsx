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

export type SellerShellProps = {
  children: React.ReactNode;
  badgeCounts?: Record<string, number>;
  className?: string;
};

export function SellerShell({ children, badgeCounts = {}, className }: SellerShellProps) {
  const [collapsed, setCollapsed] = React.useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      const stored = localStorage.getItem("zia_seller_sidebar_collapsed");
      return stored ? JSON.parse(stored) : false;
    } catch {
      return false;
    }
  });

  const [moreSheetOpen, setMoreSheetOpen] = React.useState(false);
  const pathname = usePathname() || "";

  React.useEffect(() => {
    try {
      localStorage.setItem("zia_seller_sidebar_collapsed", JSON.stringify(collapsed));
    } catch {
      // ignore storage errors
    }
  }, [collapsed]);

  const mainItems = sellerNavItems.filter((item) => item.section === "main");
  const footerItem = sellerNavItems.find((item) => item.key === "settings");

  return (
    <div className={cn("bg-bg-page text-text-primary flex min-h-screen", className)}>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "bg-bg-steel border-border-subtle elevation-raised m-4 hidden flex-col justify-between rounded-xl border p-4 transition-all duration-300 md:flex",
          collapsed ? "w-[var(--size-sidebar-collapsed)]" : "w-[var(--size-sidebar)]"
        )}
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between px-2">
            {!collapsed && (
              <Link
                href={routes.seller.dashboard()}
                className="text-text-on-steel text-lg font-bold tracking-tight"
              >
                Seller Hub
              </Link>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCollapsed(!collapsed)}
              className="text-text-on-steel hover:bg-bg-steel-soft p-1.5"
              aria-label={collapsed ? "Expand menu" : "Collapse menu"}
            >
              {collapsed ? (
                <ChevronsRight className="h-5 w-5" />
              ) : (
                <ChevronsLeft className="h-5 w-5" />
              )}
            </Button>
          </div>

          <nav className="flex flex-col gap-2" aria-label="Seller navigation">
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
                    "focus:ring-focus-ring relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus:ring-2 focus:outline-none",
                    isActive
                      ? "bg-bg-panel text-text-primary font-semibold shadow-sm"
                      : "text-text-on-steel hover:bg-bg-steel-soft hover:text-text-primary"
                  )}
                >
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  {!collapsed && (
                    <span className="flex-1 truncate">
                      {item.key.charAt(0).toUpperCase() + item.key.slice(1)}
                    </span>
                  )}
                  {!collapsed && count > 0 && (
                    <Badge className="bg-status-danger-fg text-text-inverse h-5 rounded-full px-1.5 text-xs">
                      {count}
                    </Badge>
                  )}
                  {collapsed && count > 0 && (
                    <span className="bg-status-danger-fg absolute top-1 right-1 h-2.5 w-2.5 rounded-full" />
                  )}
                  {collapsed && <span className="sr-only">{item.key}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        {footerItem && (
          <div className="border-border-strong/20 border-t pt-4">
            {(() => {
              const isActive = pathname.startsWith(footerItem.href);
              const Icon = footerItem.icon;
              return (
                <Link
                  href={footerItem.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "focus:ring-focus-ring flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus:ring-2 focus:outline-none",
                    isActive
                      ? "bg-bg-panel text-text-primary font-semibold shadow-sm"
                      : "text-text-on-steel hover:bg-bg-steel-soft hover:text-text-primary"
                  )}
                >
                  <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                  {!collapsed && <span>Settings</span>}
                  {collapsed && <span className="sr-only">Settings</span>}
                </Link>
              );
            })()}
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <main
        id="main-content"
        className="flex min-w-0 flex-1 flex-col p-4 pb-20 sm:p-6 md:pb-8 lg:p-8"
      >
        <div className="bg-bg-panel border-border-subtle flex-1 rounded-2xl border p-6 shadow-sm">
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
                "focus:ring-focus-ring flex flex-1 flex-col items-center justify-center py-1 text-xs font-medium transition-colors focus:ring-2 focus:outline-none",
                isActive
                  ? "text-action-primary font-bold"
                  : "text-text-muted hover:text-text-primary"
              )}
            >
              <Icon className="mb-1 h-5 w-5" aria-hidden="true" />
              <span>{item.key.charAt(0).toUpperCase() + item.key.slice(1)}</span>
            </Link>
          );
        })}

        {/* More Tab Opening Sheet for Payments and Settings */}
        <Sheet open={moreSheetOpen} onOpenChange={setMoreSheetOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              className="text-text-muted hover:text-text-primary focus:ring-focus-ring flex flex-1 flex-col items-center justify-center py-1 text-xs font-medium focus:ring-2 focus:outline-none"
            >
              <Menu className="mb-1 h-5 w-5" aria-hidden="true" />
              <span>More</span>
            </button>
          </SheetTrigger>
          <SheetContent side="bottom" className="rounded-t-2xl pb-8">
            <SheetHeader className="mb-4">
              <SheetTitle>More Seller Options</SheetTitle>
            </SheetHeader>
            <div className="flex flex-col gap-3">
              <Link
                href={routes.seller.payments()}
                onClick={() => setMoreSheetOpen(false)}
                className="bg-bg-raised text-text-primary flex items-center gap-3 rounded-lg p-3 font-medium"
              >
                <Wallet className="text-action-primary h-5 w-5" />
                Payments
              </Link>
              <Link
                href={routes.seller.settings()}
                onClick={() => setMoreSheetOpen(false)}
                className="bg-bg-raised text-text-primary flex items-center gap-3 rounded-lg p-3 font-medium"
              >
                <Settings className="text-action-primary h-5 w-5" />
                Settings
              </Link>
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </div>
  );
}
