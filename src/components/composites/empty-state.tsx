import * as React from "react";
import { cn } from "@/lib/utils";
import { Package } from "@/components/icons";

export type EmptyStateProps = {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
};

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "border-border-subtle bg-bg-panel flex flex-col items-center justify-center rounded-xl border p-8 text-center shadow-sm",
        className
      )}
    >
      <div className="bg-bg-steel-soft text-text-muted mb-4 flex h-12 w-12 items-center justify-center rounded-full">
        {icon || <Package className="h-6 w-6" aria-hidden="true" />}
      </div>
      <h3 className="text-text-primary text-base font-semibold">{title}</h3>
      <p className="text-text-muted mt-1 max-w-sm text-sm">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
