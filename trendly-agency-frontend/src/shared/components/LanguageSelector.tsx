import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/Select";
import { useTranslation } from "react-i18next";
import { normalizeUiLocale, UI_LANGUAGE_OPTIONS } from "@/shared/utils/locale";

export function LanguageSelector() {
  const { i18n, t } = useTranslation();
  const language = normalizeUiLocale(i18n.resolvedLanguage ?? i18n.language);

  return (
    <Select
      value={language}
      onValueChange={(val) => {
        void i18n.changeLanguage(val);
      }}
    >
      <SelectTrigger uiSize="lg" aria-label={t("common.selectLanguage")}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {UI_LANGUAGE_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
