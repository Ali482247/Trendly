import { getCurrentUiLocale } from "@/shared/utils/locale";
import {
  CURRENCY_LOCALE_BY_UI,
  DEFAULT_CURRENCY_CODE,
  DEFAULT_CURRENCY_FRACTION_DIGITS,
} from "@/shared/constants";

const formatterCache = new Map<string, Intl.NumberFormat>();

export function formatUzsCurrency(value?: number | null): string {
  if (value == null) return "-";

  const locale = CURRENCY_LOCALE_BY_UI[getCurrentUiLocale()];
  let formatter = formatterCache.get(locale);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      style: "currency",
      currency: DEFAULT_CURRENCY_CODE,
      minimumFractionDigits: DEFAULT_CURRENCY_FRACTION_DIGITS,
      maximumFractionDigits: DEFAULT_CURRENCY_FRACTION_DIGITS,
    });
    formatterCache.set(locale, formatter);
  }
  return formatter.format(value);
}
