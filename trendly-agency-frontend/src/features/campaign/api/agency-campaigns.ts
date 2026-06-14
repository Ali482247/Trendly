import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/shared/api/client";

const V1 = "/api/v1";

export interface ActiveCampaignRowDto {
  applicationId: string;
  campaignId: string;
  campaignName: string;
  brandName: string | null;
  influencerProfileId: string;
  influencerName: string;
  influencerUsername: string | null;
  influencerAvatarUrl: string | null;
  applicationStatus: string;
  submissionDate: string | null;
  deadlineDate: string | null;
  reach: number;
  engagement: number;
  niche: string | null;
}

export interface AgencyContentItemDto {
  iterationId: string;
  applicationId: string;
  campaignId: string;
  influencerUsername: string;
  influencerName: string;
  influencerAvatarUrl: string | null;
  campaignName: string;
  postingDate: string | null;
  contentType: string;
  previewUrl: string | null;
  status: "Submitted" | "Approved" | "NeedsRevision" | "Rejected";
  round: number;
}

export interface AgencyContentStatsDto {
  total: number;
  pending: number;
  approved: number;
  needsRevision: number;
  items: AgencyContentItemDto[];
}

const agencyCampaignsApi = {
  getActiveCampaigns: () =>
    apiClient<ActiveCampaignRowDto[]>(`${V1}/agency/active-campaigns`),
  getAllApplications: () =>
    apiClient<ActiveCampaignRowDto[]>(`${V1}/agency/applications`),
  getPendingApplications: () =>
    apiClient<ActiveCampaignRowDto[]>(`${V1}/agency/applications/pending`),
  getContent: () =>
    apiClient<AgencyContentStatsDto>(`${V1}/agency/content`),
};

export const agencyCampaignKeys = {
  activeCampaigns: () => ["agency", "active-campaigns"] as const,
  allApplications: () => ["agency", "applications", "all"] as const,
  pendingApplications: () => ["agency", "applications", "pending"] as const,
  content: () => ["agency", "content"] as const,
};

export function useActiveCampaignsQuery() {
  return useQuery({
    queryKey: agencyCampaignKeys.activeCampaigns(),
    queryFn: () => agencyCampaignsApi.getActiveCampaigns(),
  });
}

export function useAllApplicationsQuery() {
  return useQuery({
    queryKey: agencyCampaignKeys.allApplications(),
    queryFn: () => agencyCampaignsApi.getAllApplications(),
  });
}

export function usePendingApplicationsQuery() {
  return useQuery({
    queryKey: agencyCampaignKeys.pendingApplications(),
    queryFn: () => agencyCampaignsApi.getPendingApplications(),
  });
}

export function useAgencyContentQuery() {
  return useQuery({
    queryKey: agencyCampaignKeys.content(),
    queryFn: () => agencyCampaignsApi.getContent(),
  });
}
