import { formatUzsCurrency } from "@/shared/utils";

export { formatDate } from "@/shared/utils/format-date";

export function formatCurrency(value?: number | null): string {
  return formatUzsCurrency(value);
}

export function daysLeft(iso?: string | null): string {
  if (!iso) return "-";
  const end = new Date(iso);
  if (isNaN(end.getTime())) return "-";
  const diff = Math.ceil((end.getTime() - Date.now()) / 86_400_000);
  if (diff < 0) return "Ended";
  return `${diff} days`;
}

export function humanizeModel(model?: string | null): string {
  const map: Record<string, string> = {
    FIXED: "Fixed price",
    PERFORMANCE: "CPA",
    BARTER: "Barter",
    HYBRID: "Hybrid",
  };
  return model ? (map[model] ?? model) : "-";
}

export function requestStatusColor(status?: string): string {
  const map: Record<string, string> = {
    Accepted: "bg-success/10 text-success",
    Pending: "bg-warning/10 text-warning",
    Rejected: "bg-destructive/10 text-destructive",
  };
  return map[status ?? ""] ?? "bg-muted text-muted-foreground";
}

export function formatFollowers(n?: number): string {
  if (n == null) return "-";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}k`;
  return String(n);
}
