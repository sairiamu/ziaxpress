import * as React from "react";
import { cn } from "@/lib/utils";
import { ChevronDown } from "@/components/icons";

export interface NativeSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export const NativeSelect = React.forwardRef<HTMLSelectElement, NativeSelectProps>(
  ({ className, children, error, disabled, ...props }, ref) => {
    return (
      <div className="relative w-full">
        <select
          ref={ref}
          disabled={disabled}
          className={cn(
            "bg-bg-input text-text-primary flex h-11 w-full appearance-none rounded-md px-3 py-2 pr-10 text-sm shadow-sm transition-colors",
            "border-border-strong elevation-inset border",
            "focus-visible:ring-focus-ring focus-visible:ring-2 focus-visible:outline-none",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error && "border-status-danger-fg ring-status-danger-fg ring-1",
            className
          )}
          {...props}
        >
          {children}
        </select>
        <div className="text-text-muted pointer-events-none absolute inset-y-0 right-0 flex items-center px-3">
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </div>
      </div>
    );
  }
);
NativeSelect.displayName = "NativeSelect";
