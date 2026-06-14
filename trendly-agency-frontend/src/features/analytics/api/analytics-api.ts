import { apiClient } from "@/shared/api/client";

const V1 = "/api/v1";

export type AnalyticsMetric =
  | "CTR"
  | "ER"
  | "ROI"
  | "CPA"
  | "GMV"
  | "CPO"
  | "CPM"
  | "CPC"
  | "Clicks"
  | "Views"
  | "Reach";

export type AnalyticsValueFormat = "Number" | "Percent";
export type AnalyticsVisualization = "Bar" | "Line" | "Pie" | "Difference";
export type AnalyticsWidgetSize = "1x4" | "1x8" | "4x4" | "4x8";

export interface AnalyticsProjectDto {
  id: string;
  name: string;
}

export interface AnalyticsTemplateDto {
  id: string;
  campaignId: string | null;
  name: string;
  period: string;
  metric: AnalyticsMetric;
  valueFormat: AnalyticsValueFormat;
  visualization: AnalyticsVisualization;
  size: AnalyticsWidgetSize;
  createdAt: string;
  updatedAt: string;
}

export interface UpsertAnalyticsTemplateRequest {
  campaignId?: string | null;
  name: string;
  period: string;
  metric: AnalyticsMetric;
  valueFormat: AnalyticsValueFormat;
  visualization: AnalyticsVisualization;
  size: AnalyticsWidgetSize;
}

export const analyticsApi = {
  projects: () => apiClient<AnalyticsProjectDto[]>(`${V1}/analytics/projects`),
  getTemplates: () => apiClient<AnalyticsTemplateDto[]>(`${V1}/analytics/templates`),
  saveTemplate: (body: UpsertAnalyticsTemplateRequest) =>
    apiClient<AnalyticsTemplateDto>(`${V1}/analytics/templates`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
};
