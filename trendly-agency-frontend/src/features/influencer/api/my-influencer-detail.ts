import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/shared/api/client";

const V1 = "/api/v1";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface GenderDemoDto {
  malePercent: number;
  femalePercent: number;
}

export interface AgeDemoItem {
  range: string;
  percent: number;
}

export interface GeoDemoItem {
  country: string;
  percent: number;
}

export interface RevenuePoint {
  month: string;
  value: number;
}

export interface ContentTypeRow {
  type: string;
  count: number;
  avgViews: number;
  avgLikes: number;
  er: number;
}

export interface CollabItem {
  brandName: string;
  brandAvatarUrl: string | null;
  description: string;
  postCount: number;
  date: string;
}

export interface AudienceQualityDto {
  realFollowers: number;
  suspicious: number;
  massFollowing: number;
  bots: number;
}

export interface MyInfluencerOverviewDto {
  totalCampaigns: number;
  totalRevenue: number;
  agencyShare: number;
  totalCampaignsDelta: number;
  followers: number;
  engagementRate: number;
  averageLikes: number;
  averageViews: number;
  gender: GenderDemoDto | null;
  ageGroups: AgeDemoItem[];
  geography: GeoDemoItem[];
  revenueHistory: RevenuePoint[];
  contentTypes: ContentTypeRow[];
  collabs: CollabItem[];
  audienceQuality: AudienceQualityDto | null;
}

export interface ContractChangeRequestDto {
  id: string;
  newModel: string;
  newCommissionRate: number;
  newInfluencerRate: number;
  comment: string | null;
  status: "Pending" | "Approved" | "Rejected";
  requestedByName: string | null;
  respondedByName: string | null;
  createdAt: string;
  respondedAt: string | null;
}

export interface MyInfluencerContractDto {
  id: string;
  model: "Percentage" | "Fixed" | "FullToInfluencer";
  commissionRate: number;
  influencerRate: number;
  minimumRate: number;
  paymentTermDays: number;
  contractTermMonths: number;
  status: "Active" | "PendingChange" | "Terminated";
  pendingRequest: ContractChangeRequestDto | null;
  recentHistory: ContractChangeRequestDto[];
  createdAt: string;
}

export interface ProposeContractChangeRequest {
  model: string;
  commissionRate: number;
  comment?: string;
}

export interface MyInfluencerCampaignDto {
  campaignId: string;
  name: string;
  brandName: string | null;
  brandAvatarUrl: string | null;
  startDate: string;
  endDate: string;
  status: string;
  postCount: number;
  reach: number;
  engagement: number;
  payment: number;
  daysLeft: number;
}

export interface MyInfluencerCampaignsDto {
  total: number;
  active: number;
  completed: number;
  totalRevenue: number;
  items: MyInfluencerCampaignDto[];
}

export interface ContractHistoryItemDto {
  id: string;
  type: string;
  date: string;
  status: string;
  initiatorName: string | null;
  initiatorAvatarUrl: string | null;
  note: string | null;
  before: Record<string, string> | null;
  after: Record<string, string> | null;
  proposed: Record<string, string> | null;
}

// ─── API ───────────────────────────────────────────────────────────────────────

const myInfluencerApi = {
  getOverview: (profileId: string) =>
    apiClient<MyInfluencerOverviewDto>(`${V1}/my-influencers/${profileId}/overview`),
  getContract: (profileId: string) =>
    apiClient<MyInfluencerContractDto>(`${V1}/my-influencers/${profileId}/contract`),
  proposeChange: (profileId: string, req: ProposeContractChangeRequest) =>
    apiClient<void>(`${V1}/my-influencers/${profileId}/contract/propose`, {
      method: "POST",
      body: JSON.stringify(req),
    }),
  getHistory: (profileId: string) =>
    apiClient<ContractHistoryItemDto[]>(`${V1}/my-influencers/${profileId}/history`),
  getCampaigns: (profileId: string) =>
    apiClient<MyInfluencerCampaignsDto>(`${V1}/my-influencers/${profileId}/campaigns`),
};

// ─── Query Keys ───────────────────────────────────────────────────────────────

export const myInfluencerKeys = {
  all: (profileId: string) => ["my-influencer", profileId] as const,
  overview: (profileId: string) => ["my-influencer", profileId, "overview"] as const,
  contract: (profileId: string) => ["my-influencer", profileId, "contract"] as const,
  history: (profileId: string) => ["my-influencer", profileId, "history"] as const,
  campaigns: (profileId: string) => ["my-influencer", profileId, "campaigns"] as const,
};

// ─── Hooks ────────────────────────────────────────────────────────────────────

export function useOverviewQuery(profileId: string) {
  return useQuery({
    queryKey: myInfluencerKeys.overview(profileId),
    queryFn: () => myInfluencerApi.getOverview(profileId),
    enabled: !!profileId,
  });
}

export function useContractQuery(profileId: string) {
  return useQuery({
    queryKey: myInfluencerKeys.contract(profileId),
    queryFn: () => myInfluencerApi.getContract(profileId),
    enabled: !!profileId,
  });
}

export function useHistoryQuery(profileId: string) {
  return useQuery({
    queryKey: myInfluencerKeys.history(profileId),
    queryFn: () => myInfluencerApi.getHistory(profileId),
    enabled: !!profileId,
  });
}

export function useCampaignsQuery(profileId: string) {
  return useQuery({
    queryKey: myInfluencerKeys.campaigns(profileId),
    queryFn: () => myInfluencerApi.getCampaigns(profileId),
    enabled: !!profileId,
  });
}

export function useProposeChangeMutation(profileId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (req: ProposeContractChangeRequest) =>
      myInfluencerApi.proposeChange(profileId, req),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: myInfluencerKeys.contract(profileId) });
      void qc.invalidateQueries({ queryKey: myInfluencerKeys.history(profileId) });
    },
  });
}
