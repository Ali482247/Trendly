export type UiCurrencyLocale = "en-US" | "ru-RU" | "uz-UZ";

export const DEFAULT_CURRENCY_CODE = "UZS" as const;
export const DEFAULT_CURRENCY_FRACTION_DIGITS = 0 as const;

export const CURRENCY_LOCALE_BY_UI = {
  en: "en-US",
  ru: "ru-RU",
  uz: "uz-UZ",
} as const satisfies Readonly<Record<"en" | "ru" | "uz", UiCurrencyLocale>>;
