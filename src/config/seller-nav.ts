import { routes } from "./routes";
import { Dashboard, Package, Receipt, Truck, Wallet, Settings } from "@/components/icons";
import type { ComponentType } from "react";

export type SellerNavItem = {
  key: string;
  labelKey: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  section: "main" | "footer";
};

export const sellerNavItems: SellerNavItem[] = [
  {
    key: "dashboard",
    labelKey: "sellerNav.dashboard",
    href: routes.seller.dashboard(),
    icon: Dashboard,
    section: "main",
  },
  {
    key: "products",
    labelKey: "sellerNav.products",
    href: routes.seller.products(),
    icon: Package,
    section: "main",
  },
  {
    key: "orders",
    labelKey: "sellerNav.orders",
    href: routes.seller.orders(),
    icon: Receipt,
    section: "main",
  },
  {
    key: "shipping",
    labelKey: "sellerNav.shipping",
    href: routes.seller.shipping(),
    icon: Truck,
    section: "main",
  },
  {
    key: "payments",
    labelKey: "sellerNav.payments",
    href: routes.seller.payments(),
    icon: Wallet,
    section: "main",
  },
  {
    key: "settings",
    labelKey: "sellerNav.settings",
    href: routes.seller.settings(),
    icon: Settings,
    section: "footer",
  },
];
