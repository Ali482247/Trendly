import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { analyticsApi, type UpsertAnalyticsTemplateRequest } from "./analytics-api";

export const analyticsKeys = {
  projects: () => ["analytics", "projects"] as const,
  templates: () => ["analytics", "templates"] as const,
};

export function useAnalyticsProjectsQuery() {
  return useQuery({
    queryKey: analyticsKeys.projects(),
    queryFn: analyticsApi.projects,
  });
}

export function useAnalyticsTemplatesQuery() {
  return useQuery({
    queryKey: analyticsKeys.templates(),
    queryFn: analyticsApi.getTemplates,
  });
}

export function useSaveAnalyticsTemplateMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: UpsertAnalyticsTemplateRequest) => analyticsApi.saveTemplate(body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: analyticsKeys.templates() });
    },
  });
}
