import type { UiLocale } from "@/shared/utils/locale";
import type { PolicyContent } from "@/features/legal/data/types";
import { EN_POLICY } from "@/features/legal/data/privacyPolicyContent.en";
import { RU_POLICY } from "@/features/legal/data/privacyPolicyContent.ru";
import { UZ_POLICY } from "@/features/legal/data/privacyPolicyContent.uz";

export const PRIVACY_POLICY_BY_LOCALE: Record<UiLocale, PolicyContent> = {
  en: EN_POLICY,
  ru: RU_POLICY,
  uz: UZ_POLICY,
};

export type { PolicyContent } from "@/features/legal/data/types";
