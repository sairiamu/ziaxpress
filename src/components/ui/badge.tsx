import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const BADGE_VARIANT_TOKENS = {
  neutral: { fg: "var(--color-text-on-steel)", bg: "var(--color-bg-steel-soft)" },
  brand: { fg: "var(--color-on-action-primary)", bg: "var(--color-action-primary)" },
  success: { fg: "var(--color-status-success-fg)", bg: "var(--color-status-success-bg)" },
  warning: { fg: "var(--color-status-warning-fg)", bg: "var(--color-status-warning-bg)" },
  danger: { fg: "var(--color-status-danger-fg)", bg: "var(--color-status-danger-bg)" },
  info: { fg: "var(--color-status-info-fg)", bg: "var(--color-status-info-bg)" },
  "solid-danger": { fg: "#ffffff", bg: "#a32116" }, // token-check-ignore: solid danger token pair
  count: { fg: "var(--color-count-fg)", bg: "var(--color-count-bg)" },
} as const;

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full font-medium transition-colors",
  {
    variants: {
      variant: {
        neutral: "bg-bg-steel-soft text-text-on-steel border border-border-subtle",
        brand: "bg-action-primary text-on-action-primary",
        success: "bg-status-success-bg text-status-success-fg",
        warning: "bg-status-warning-bg text-status-warning-fg",
        danger: "bg-status-danger-bg text-status-danger-fg",
        info: "bg-status-info-bg text-status-info-fg",
        "solid-danger": "bg-[#a32116] text-white", // token-check-ignore: solid danger utility
        count: "bg-[var(--color-count-bg)] text-[var(--color-count-fg)]",
      },
      size: {
        sm: "px-2 py-0.5 text-xs",
        md: "px-3 py-1 text-sm",
      },
    },
    defaultVariants: {
      variant: "neutral",
      size: "sm",
    },
  }
);

export type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

function Badge({ className, variant, size, dot = false, children, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant, size }), className)} {...props}>
      {dot && (
        <span
          className={cn(
            "size-1.5 rounded-full",
            variant === "brand" && "bg-on-action-primary",
            variant === "success" && "bg-status-success-fg",
            variant === "warning" && "bg-status-warning-fg",
            (variant === "danger" || variant === "solid-danger") && "bg-status-danger-fg",
            variant === "info" && "bg-status-info-fg",
            variant === "neutral" && "bg-text-on-steel",
            variant === "count" && "bg-count-fg"
          )}
        />
      )}
      {children}
    </div>
  );
}

export { Badge, badgeVariants };
