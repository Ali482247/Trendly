import { createElement } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/shared/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: LucideIcon;
  trend?: {
    value: number;
    isUp: boolean;
  };
  className?: string;
}

export function StatCard({ title, value, description, icon, trend, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "bg-card text-card-foreground flex flex-col gap-2 rounded-lg border p-5 shadow-none",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-muted-foreground text-sm leading-none font-medium">{title}</span>
        {icon && createElement(icon, { className: "text-muted-foreground size-4" })}
      </div>
      <div className="flex flex-col gap-1">
        <div className="font-display text-foreground text-2xl leading-tight font-bold">{value}</div>
        {(description || trend) && (
          <div className="flex items-center gap-2">
            {trend && (
              <span
                className={cn(
                  "text-xs font-medium",
                  trend.isUp ? "text-success" : "text-destructive"
                )}
              >
                {trend.isUp ? "+" : "-"}
                {trend.value}%
              </span>
            )}
            {description && <p className="text-muted-foreground text-xs">{description}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
