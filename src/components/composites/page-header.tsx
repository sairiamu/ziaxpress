import * as React from "react";
import { cn } from "@/lib/utils";

export type PageHeaderProps = {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
};

export function PageHeader({ title, description, actions, className }: PageHeaderProps) {
  return (
    <div
      className={cn(
        "mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div>
        <h1 className="text-text-primary text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="text-text-muted mt-1 text-sm">{description}</p>}
      </div>
      {actions && (
        <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
          {actions}
        </div>
      )}
    </div>
  );
}
