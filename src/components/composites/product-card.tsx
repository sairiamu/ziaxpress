import * as React from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { ProductMedia } from "./product-media";
import { formatTzs } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

export type ProductCardProps = {
  title: string;
  price: number;
  isPriceFrom?: boolean;
  storeName?: string;
  href: string;
  action?: "add" | "choose" | "soldOut";
  actionLabel?: string;
  onAction?: () => void;
  badge?: React.ReactNode;
  className?: string;
  mediaClassName?: string;
};

export function ProductCard({
  title,
  price,
  isPriceFrom = false,
  storeName,
  href,
  action = "add",
  actionLabel = action === "soldOut"
    ? "Sold out"
    : action === "choose"
      ? "Choose options"
      : "Add to cart",
  onAction,
  badge,
  className,
  mediaClassName,
}: ProductCardProps) {
  const t = useTranslations("productCard");
  const isSoldOut = action === "soldOut";
  const translatedActionLabel =
    actionLabel === "Sold out"
      ? t("soldOut")
      : actionLabel === "Choose options"
        ? t("chooseOptions")
        : actionLabel === "Add to cart"
          ? t("addToCart")
          : actionLabel;

  return (
    <Card
      className={cn(
        "group bg-bg-storefront-card text-text-on-steel border-border-subtle relative flex flex-col overflow-hidden transition-all duration-200",
        "@media (hover: hover):hover:-translate-y-1 @media (hover: hover):hover:shadow-lg",
        className
      )}
    >
      <div className="bg-bg-steel-soft relative">
        <ProductMedia title={title} className={cn("aspect-[4/3]", mediaClassName)} />
        {badge && <div className="absolute top-2 left-2 z-10">{badge}</div>}
      </div>
      <CardContent className="flex flex-1 flex-col justify-between p-3">
        <div>
          {storeName && <p className="text-text-on-steel mb-1 text-xs opacity-90">{storeName}</p>}
          <h3 className="text-text-on-steel mb-2 line-clamp-2 text-sm font-semibold">
            <Link
              href={href}
              className="focus:ring-focus-ring rounded-sm focus:ring-2 focus:outline-none"
            >
              <span className="absolute inset-0 z-0" aria-hidden="true" />
              {title}
            </Link>
          </h3>
        </div>
        <div>
          <div className="text-text-on-steel mb-3 text-base font-bold">
            {isPriceFrom && (
              <span className="text-text-on-steel mr-1 text-xs font-normal opacity-85">From</span>
            )}
            {formatTzs(price)}
          </div>
          <Button
            type="button"
            disabled={isSoldOut}
            onClick={(e) => {
              e.stopPropagation();
              onAction?.();
            }}
            className={cn(
              "relative z-10 h-9 w-full rounded-lg text-xs font-semibold",
              isSoldOut
                ? "bg-bg-steel text-text-on-steel cursor-not-allowed opacity-75"
                : "bg-action-primary text-on-action-primary hover:bg-action-primary-hover"
            )}
          >
            {translatedActionLabel}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
