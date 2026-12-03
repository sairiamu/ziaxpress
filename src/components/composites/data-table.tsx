import * as React from "react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "./empty-state";
import { Button } from "@/components/ui/button";

export type Column<T> = {
  id: string;
  header: string;
  cell: (item: T) => React.ReactNode;
  align?: "left" | "center" | "right";
  priority: "primary" | "secondary";
  mobileLabel?: string;
};

export type DataTableProps<T> = {
  data: T[];
  columns: Column<T>[];
  keyExtractor: (item: T) => string;
  isLoading?: boolean;
  isError?: boolean;
  errorSlot?: React.ReactNode;
  emptySlot?: React.ReactNode;
  page?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  actions?: (item: T) => React.ReactNode;
  caption?: string;
  className?: string;
};

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  isLoading = false,
  isError = false,
  errorSlot,
  emptySlot,
  page = 1,
  totalPages = 1,
  onPageChange,
  actions,
  caption = "Data table",
  className,
}: DataTableProps<T>) {
  if (isError) {
    return (
      <div className="text-status-danger-fg p-8 text-center">
        {errorSlot || "Failed to load data. Please try again."}
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="bg-bg-steel-soft h-14 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      emptySlot || (
        <EmptyState
          title="Nothing here yet"
          description="There are no records to display at this time."
        />
      )
    );
  }

  const primaryColumns = columns.filter((c) => c.priority === "primary");
  const secondaryColumns = columns.filter((c) => c.priority === "secondary");

  return (
    <div className={cn("space-y-4", className)}>
      {/* Desktop Table View */}
      <div className="elevation-raised border-border-subtle bg-bg-panel hidden overflow-hidden rounded-xl border md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">{caption}</caption>
            <thead className="bg-bg-steel-soft text-text-primary border-border-subtle sticky top-0 z-10 border-b font-semibold">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.id}
                    className={cn(
                      "px-4 py-3",
                      col.align === "center" && "text-center",
                      col.align === "right" && "text-right"
                    )}
                  >
                    {col.header}
                  </th>
                ))}
                {actions && <th className="px-4 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-border-subtle divide-y">
              {data.map((item) => (
                <tr
                  key={keyExtractor(item)}
                  className="@media (hover: hover):hover:bg-bg-raised/50 transition-colors"
                >
                  {columns.map((col) => (
                    <td
                      key={col.id}
                      className={cn(
                        "text-text-primary px-4 py-3",
                        col.align === "center" && "text-center",
                        col.align === "right" && "text-right"
                      )}
                    >
                      {col.cell(item)}
                    </td>
                  ))}
                  {actions && <td className="px-4 py-3 text-right">{actions(item)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Stacked Cards View */}
      <div className="space-y-3 md:hidden">
        {data.map((item) => (
          <div
            key={keyExtractor(item)}
            className="border-border-subtle bg-bg-panel space-y-3 rounded-xl border p-4 shadow-sm"
          >
            <div>
              {primaryColumns.map((col) => (
                <div key={col.id} className="text-text-primary text-base font-semibold">
                  {col.cell(item)}
                </div>
              ))}
            </div>
            {secondaryColumns.length > 0 && (
              <div className="border-border-subtle grid grid-cols-2 gap-2 border-t pt-2 text-xs">
                {secondaryColumns.map((col) => (
                  <div key={col.id}>
                    <span className="text-text-muted block">{col.mobileLabel || col.header}</span>
                    <span className="text-text-primary font-medium">{col.cell(item)}</span>
                  </div>
                ))}
              </div>
            )}
            {actions && (
              <div className="border-border-subtle flex justify-end border-t pt-2">
                {actions(item)}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Simple Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => onPageChange?.(page - 1)}
          >
            Previous
          </Button>
          <span className="text-text-muted text-sm">
            Page {page} of {totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => onPageChange?.(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
