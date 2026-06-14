import { getCurrentUiLocale } from "@/shared/utils/locale";

/** Format an ISO date string to DD.MM.YYYY. */
export function formatDate(iso?: string | null, fallback = "-"): string {
  if (!iso) return fallback;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return fallback;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}.${mm}.${yyyy}`;
}

/** Format an ISO date string to a locale-aware short date (e.g. "5 January"). */
export function formatDateShort(
  iso?: string | null,
  locale: string = getCurrentUiLocale()
): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "-";
  return d.toLocaleDateString(locale, { day: "numeric", month: "long" });
}
