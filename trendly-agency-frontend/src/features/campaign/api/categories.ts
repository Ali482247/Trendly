import { apiClient } from "@/shared/api/client";
import type { UiLocale } from "@/shared/utils/locale";
import type { CategoryDto } from "@/features/campaign/api/contract";

export function getCategories(lang: UiLocale, search?: string) {
  const params = new URLSearchParams({ lang, ...(search ? { search } : {}) });
  return apiClient<CategoryDto[]>(`/api/v1/categories?${params.toString()}`, { method: "GET" });
}
