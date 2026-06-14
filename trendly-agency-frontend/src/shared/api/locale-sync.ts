import i18n from "@/i18n";
import { tokenStore } from "@/shared/api/token-store";
import { meApi, type Locale } from "@/shared/api/backend";

/**
 * When the UI language changes, persist it to the authenticated user's profile
 * so future sessions default to the same choice. Unauthenticated changes are
 * ignored; the Accept-Language header on every request already carries the
 * per-request preference in the meantime.
 */
function mapToBackendLocale(lng: string | undefined): Locale | null {
  const l = (lng ?? "").toLowerCase();
  if (l.startsWith("ru")) return "Ru";
  if (l.startsWith("en")) return "En";
  if (l.startsWith("uz")) return "Uz";
  return null;
}

let lastSynced: Locale | null = null;

export function installLocaleSync(): void {
  i18n.on("languageChanged", (lng) => {
    if (!tokenStore.hasTokens()) return;
    const locale = mapToBackendLocale(lng);
    if (!locale || locale === lastSynced) return;
    lastSynced = locale;
    meApi.updateLocale(locale).catch(() => {
      // Swallow failures - next language change or login will retry.
      lastSynced = null;
    });
  });
}
