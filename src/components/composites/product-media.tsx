import * as React from "react";
import { cn } from "@/lib/utils";

export type ProductMediaProps = {
  title?: string;
  children?: React.ReactNode;
  className?: string;
};

export function ProductMedia({ children, className }: ProductMediaProps) {
  return (
    <div
      className={cn(
        "bg-bg-steel-soft text-text-on-steel relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-t-xl",
        className
      )}
    >
      {children}
    </div>
  );
}
