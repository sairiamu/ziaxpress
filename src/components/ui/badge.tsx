import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full font-medium transition-colors",
  {
    variants: {
      variant: {
        neutral: "bg-muted text-muted-foreground border border-border",
        brand: "bg-action-primary text-on-action-primary",
        success: "bg-status-success-bg text-status-success-fg",
        warning: "bg-status-warning-bg text-status-warning-fg",
        danger: "bg-status-danger-bg text-status-danger-fg",
        info: "bg-status-info-bg text-status-info-fg",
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
            variant === "danger" && "bg-status-danger-fg",
            variant === "info" && "bg-status-info-fg",
            variant === "neutral" && "bg-muted-foreground"
          )}
        />
      )}
      {children}
    </div>
  );
}

export { Badge, badgeVariants };
