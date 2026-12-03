"use client";

import { PageHeader } from "@/components/composites/page-header";
import { StatCard } from "@/components/composites/stat-card";
import { DataTable, type Column } from "@/components/composites/data-table";
import { FIXTURE_ORDERS, type FixtureOrder } from "@/dev/fixtures";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatTzs } from "@/lib/money";

type SellerDemoProps = {
  isLoading: boolean;
  isEmpty: boolean;
};

export function SellerDemo({ isLoading, isEmpty }: SellerDemoProps) {
  const columns: Column<FixtureOrder>[] = [
    {
      id: "id",
      header: "Order ID",
      cell: (item) => <span className="text-text-primary font-semibold">{item.id}</span>,
      priority: "primary",
      mobileLabel: "Order ID",
    },
    {
      id: "customerName",
      header: "Customer",
      cell: (item) => item.customerName,
      priority: "secondary",
      mobileLabel: "Customer",
    },
    {
      id: "total",
      header: "Total",
      cell: (item) => formatTzs(item.total),
      align: "right",
      priority: "primary",
      mobileLabel: "Total Amount",
    },
    {
      id: "status",
      header: "Status",
      cell: (item) => (
        <Badge
          className={
            item.status === "Delivered"
              ? "bg-status-success-bg text-status-success-fg"
              : item.status === "Confirmed"
                ? "bg-status-info-bg text-status-info-fg"
                : "bg-status-warning-bg text-status-warning-fg"
          }
        >
          {item.status}
        </Badge>
      ),
      align: "center",
      priority: "secondary",
      mobileLabel: "Status",
    },
    {
      id: "date",
      header: "Date",
      cell: (item) => item.date,
      priority: "secondary",
      mobileLabel: "Date",
    },
  ];

  return (
    <>
      <PageHeader
        title="Store Orders & Management"
        description="Manage your incoming orders and customer transactions with manual payment verification."
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => {}}>
              Export CSV
            </Button>
            <Button
              size="sm"
              className="bg-action-primary text-on-action-primary"
              onClick={() => {}}
            >
              New Product
            </Button>
          </div>
        }
      />

      <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Sales" value={formatTzs(1450000)} hint="+18% from last month" />
        <StatCard label="Active Orders" value="12" hint="3 pending verification" />
        <StatCard label="Products Listed" value="24" hint="2 sold out" />
        <StatCard label="Store Rating" value="4.8 / 5.0" hint="Based on 84 reviews" />
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold">Recent Customer Orders</h3>
        <div className="flex gap-2 text-xs">
          <a href="?loading=true" className="text-link underline">
            Toggle Loading
          </a>
          <a href="?empty=true" className="text-link underline">
            Toggle Empty
          </a>
          <a href="?" className="text-link underline">
            Reset
          </a>
        </div>
      </div>

      <DataTable
        data={isEmpty ? [] : FIXTURE_ORDERS}
        columns={columns}
        keyExtractor={(item) => item.id}
        isLoading={isLoading}
        totalPages={3}
        page={1}
        actions={() => (
          <Button size="sm" variant="outline" className="text-xs" onClick={() => {}}>
            Review
          </Button>
        )}
      />
    </>
  );
}
