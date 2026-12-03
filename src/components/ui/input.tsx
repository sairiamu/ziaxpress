import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  leadingSlot?: React.ReactNode;
  trailingSlot?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type,
      error,
      "aria-invalid": ariaInvalid,
      "aria-describedby": ariaDescribedBy,
      leadingSlot,
      trailingSlot,
      ...props
    },
    ref
  ) => {
    const hasError = Boolean(error || ariaInvalid);
    return (
      <div
        className={cn(
          "bg-bg-input text-foreground border-strong focus-within:ring-ring elevation-inset flex h-10 w-full items-center rounded-md border px-3 py-2 text-sm transition-colors focus-within:ring-2 focus-within:outline-none disabled:cursor-not-allowed disabled:opacity-50",
          hasError && "border-destructive focus-within:ring-destructive",
          className
        )}
      >
        {leadingSlot && <span className="text-muted-foreground mr-2 shrink-0">{leadingSlot}</span>}
        <input
          type={type}
          className="placeholder:text-muted-foreground w-full bg-transparent file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:outline-none disabled:cursor-not-allowed"
          aria-invalid={hasError ? true : undefined}
          aria-describedby={ariaDescribedBy}
          ref={ref}
          {...props}
        />
        {trailingSlot && (
          <span className="text-muted-foreground ml-2 shrink-0">{trailingSlot}</span>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input };
