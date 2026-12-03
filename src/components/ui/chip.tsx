"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

const chipVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg-page disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        filled:
          "bg-action-primary text-on-action-primary elevation-raised hover:bg-action-primary-hover",
        outline: "border border-border bg-card text-foreground hover:bg-muted",
      },
      selected: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      {
        variant: "outline",
        selected: true,
        className: "border-action-primary bg-action-primary/10 text-action-primary font-semibold",
      },
      {
        variant: "filled",
        selected: true,
        className: "ring-2 ring-ring ring-offset-2",
      },
    ],
    defaultVariants: {
      variant: "outline",
      selected: false,
    },
  }
);

export interface ChipProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof chipVariants> {
  asChild?: boolean;
  removable?: boolean;
  onRemove?: () => void;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
}

const Chip = React.forwardRef<HTMLButtonElement, ChipProps>(
  (
    {
      className,
      variant,
      selected,
      removable,
      onRemove,
      leadingIcon,
      trailingIcon,
      asChild = false,
      children,
      onClick,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(chipVariants({ variant, selected }), className)}
        aria-pressed={selected ?? undefined}
        onClick={onClick}
        {...props}
      >
        {selected && variant === "outline" ? (
          <Check className="text-action-primary size-4 shrink-0" />
        ) : (
          leadingIcon
        )}
        <span>{children}</span>
        {trailingIcon}
        {removable && (
          <span
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              onRemove?.();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                e.stopPropagation();
                onRemove?.();
              }
            }}
            className="hover:bg-foreground/10 ml-1 rounded-full p-0.5"
            aria-label="Remove chip"
          >
            <X className="size-3.5 shrink-0" />
          </span>
        )}
      </Comp>
    );
  }
);
Chip.displayName = "Chip";

export { Chip, chipVariants };
