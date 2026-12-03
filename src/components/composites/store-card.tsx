import * as React from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Link } from "@/i18n/navigation";

export type StoreCardProps = {
  name: string;
  location: string;
  productCount: number;
  href: string;
  className?: string;
};

export function StoreCard({ name, location, productCount, href, className }: StoreCardProps) {
  const initial = name.charAt(0).toUpperCase();

  return (
    <Card
      className={cn(
        "group bg-bg-storefront-card text-text-on-steel border-border-subtle relative flex flex-col overflow-hidden p-5 transition-all duration-200",
        "@media (hover: hover):hover:-translate-y-1 @media (hover: hover):hover:shadow-lg",
        className
      )}
    >
      <div className="mb-3 flex items-center gap-4">
        <div className="bg-bg-steel-soft text-text-on-steel flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg font-bold">
          {initial}
        </div>
        <div>
          <h3 className="text-text-on-steel text-base font-semibold">
            <Link
              href={href}
              className="focus:ring-focus-ring rounded-sm focus:ring-2 focus:outline-none"
            >
              <span className="absolute inset-0 z-0" aria-hidden="true" />
              {name}
            </Link>
          </h3>
          <p className="text-text-on-steel text-xs opacity-90">{location}</p>
        </div>
      </div>
      <div className="text-text-on-steel text-xs opacity-85">
        {productCount} {productCount === 1 ? "product" : "products"}
      </div>
    </Card>
  );
}
