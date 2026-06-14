import i18n from "@/i18n";

export type UiLocale = "en" | "ru" | "uz";

export const UI_LANGUAGE_OPTIONS = [
  { value: "ru", label: "RU" },
  { value: "uz", label: "UZ" },
  { value: "en", label: "EN" },
] as const satisfies ReadonlyArray<{ value: UiLocale; label: string }>;

export function normalizeUiLocale(language: string | undefined | null): UiLocale {
  const lang = (language ?? "").toLowerCase();

  if (lang.startsWith("ru")) return "ru";
  if (lang.startsWith("uz")) return "uz";
  if (lang.startsWith("en")) return "en";
  return "ru";
}

export function getCurrentUiLocale(): UiLocale {
  return normalizeUiLocale(i18n.resolvedLanguage ?? i18n.language);
}
