import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Skeleton } from "@/shared/ui/Skeleton";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  /** "page" (default, fills page body), "section" (medium), "inline" (small) */
  size?: "page" | "section" | "inline";
}

export function EmptyState({
  // eslint-disable-next-line @typescript-eslint/naming-convention -- React component prop rendered as JSX tag requires PascalCase
  icon: Icon,
  title,
  description,
  action,
  size = "page",
}: EmptyStateProps) {
  const sizeClass = {
    page: "min-h-[450px]",
    section: "min-h-[280px]",
    inline: "min-h-[160px]",
  }[size];

  return (
    <div
      className={`animate-in fade-in flex ${sizeClass} flex-col items-center justify-center gap-3 p-8 text-center duration-500`}
    >
      {Icon && <Icon className="text-muted-foreground size-10" strokeWidth={1.5} />}
      <div className="flex flex-col gap-1">
        <h3 className="text-foreground text-xl font-bold tracking-tight">{title}</h3>
        {description && (
          <p className="text-muted-foreground mx-auto max-w-sm text-sm leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

interface LoadingStateProps {
  /** "page" (default), "section", "inline" */
  size?: "page" | "section" | "inline";
}

export function LoadingState({ size = "page" }: LoadingStateProps = {}) {
  const sizeClass = {
    page: "min-h-[450px]",
    section: "min-h-[280px]",
    inline: "min-h-[160px]",
  }[size];

  const rows = size === "inline" ? 2 : size === "section" ? 4 : 6;

  return (
    <div className={`flex ${sizeClass} flex-col gap-3 p-6`}>
      <Skeleton className="h-6 w-1/3" />
      <div className="flex flex-col gap-2">
        {Array.from({ length: rows }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full rounded-md" />
        ))}
      </div>
    </div>
  );
}
