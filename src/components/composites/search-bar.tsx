"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Search, X } from "@/components/icons";
import { Button } from "@/components/ui/button";

export type SearchBarProps = {
  defaultValue?: string;
  placeholder?: string;
  size?: "sm" | "md" | "lg";
  onSubmitQuery: (query: string) => void;
  className?: string;
  searchLabel?: string;
};

export function SearchBar({
  defaultValue = "",
  placeholder = "Search shops or products",
  size = "md",
  onSubmitQuery,
  className,
  searchLabel = "Search",
}: SearchBarProps) {
  const [value, setValue] = React.useState(defaultValue);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitQuery(value);
  };

  const handleClear = () => {
    setValue("");
    onSubmitQuery("");
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn("relative flex w-full items-center", className)}
    >
      <div className="relative flex w-full items-center">
        <span className="text-text-muted pointer-events-none absolute left-3">
          <Search className="h-4 w-4" aria-hidden="true" />
        </span>
        <input
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          aria-label={searchLabel}
          className={cn(
            "bg-bg-input text-text-primary placeholder:text-text-muted border-border-strong elevation-inset w-full rounded-md border pr-16 pl-9 transition-colors",
            "focus-visible:ring-focus-ring focus-visible:ring-2 focus-visible:outline-none",
            size === "sm" && "h-9 text-xs",
            size === "md" && "h-11 min-h-[var(--size-touch-min)] text-sm",
            size === "lg" && "h-12 min-h-[var(--size-touch-min)] text-base"
          )}
        />
        {value && (
          <button
            type="button"
            onClick={handleClear}
            className="text-text-muted hover:text-text-primary focus:ring-focus-ring absolute right-12 rounded-sm p-1 focus:ring-2 focus:outline-none"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <Button
          type="submit"
          size="sm"
          className="bg-action-primary text-on-action-primary hover:bg-action-primary-hover absolute right-1.5 h-8 px-3"
        >
          {searchLabel}
        </Button>
      </div>
    </form>
  );
}
