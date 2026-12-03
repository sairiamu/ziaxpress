import * as React from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

export type StatCardProps = {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ReactNode;
  className?: string;
};

export function StatCard({ label, value, hint, icon, className }: StatCardProps) {
  return (
    <Card className={cn("elevation-raised bg-bg-panel border-border-subtle p-5", className)}>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-text-muted text-sm font-medium">{label}</span>
        {icon && <div className="text-text-muted">{icon}</div>}
      </div>
      <div className="text-text-primary mb-1 text-2xl font-bold tracking-tight">{value}</div>
      {hint && <p className="text-text-muted text-xs">{hint}</p>}
    </Card>
  );
}
