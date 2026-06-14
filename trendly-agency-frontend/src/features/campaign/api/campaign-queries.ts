import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  saveCampaignDraft,
  publishCampaign,
  cancelCampaign,
  completeCampaign,
  getMyCampaigns,
  getCampaignRequests,
  updateRequestStatus,
  getCampaignInvites,
  sendCampaignInvites,
  cancelInvite,
  getCampaignCollaborators,
  applyOnBehalf,
  getDiscoverCampaign,
  type InvitePick,
  type ApplyBehalfPick,
} from "@/features/campaign/api/campaign-endpoints";
import { campaignKeys } from "@/features/campaign/api/keys";
import { iterationApi } from "@/shared/api/backend";
import type { RequestStatus } from "@/features/campaign/types";

export function useSaveCampaignDraftMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveCampaignDraft,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: campaignKeys.myCampaigns() }),
  });
}

export function usePublishCampaignMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: publishCampaign,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: campaignKeys.myCampaigns() }),
  });
}

export function useCancelCampaignMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (campaignId: string) => cancelCampaign(campaignId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: campaignKeys.myCampaigns() }),
  });
}

export function useCompleteCampaignMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (campaignId: string) => completeCampaign(campaignId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: campaignKeys.myCampaigns() }),
  });
}

export function useMyCampaignsQuery() {
  return useQuery({
    queryKey: campaignKeys.myCampaigns(),
    queryFn: getMyCampaigns,
  });
}

export function useCampaignRequestsQuery(campaignId: string) {
  return useQuery({
    queryKey: campaignKeys.requests(campaignId),
    queryFn: () => getCampaignRequests(campaignId),
    enabled: Boolean(campaignId),
  });
}

export function useUpdateRequestStatusMutation(campaignId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ requestId, status }: { requestId: string; status: RequestStatus }) =>
      updateRequestStatus(campaignId, requestId, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: campaignKeys.requests(campaignId) }),
  });
}

export function useCampaignInvitesQuery(campaignId: string) {
  return useQuery({
    queryKey: campaignKeys.invites(campaignId),
    queryFn: () => getCampaignInvites(campaignId),
    enabled: Boolean(campaignId),
  });
}

export function useSendInvitesMutation(campaignId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (picks: InvitePick[]) => sendCampaignInvites(campaignId, picks),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: campaignKeys.invites(campaignId) }),
  });
}

export function useCancelInviteMutation(campaignId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (inviteId: string) => cancelInvite(inviteId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: campaignKeys.invites(campaignId) }),
  });
}

interface CampaignMetricsStub {
  totalRequests: number;
  acceptedRequests: number;
  totalInvites: number;
  acceptedInvites: number;
  pendingInvites: number;
  totalInfluencers: number;
  contentDelivered: string;
  conversion: number;
  engagementRate: number;
  impressions: number;
  clicks: number;
  ctr: number;
}

interface CampaignTransactionStub {
  id: string;
  transactionNumber: string;
  amount: number;
  type: string;
  status: string;
  counterpartyName?: string | null;
  createdAt: string;
}

export function useCampaignMetricsQuery(_campaignId: string) {
  return useQuery<CampaignMetricsStub | null>({
    queryKey: campaignKeys.metrics(_campaignId),
    queryFn: async () => null,
    enabled: false,
  });
}

export function useCampaignTransactionsQuery(_campaignId: string) {
  return useQuery<CampaignTransactionStub[]>({
    queryKey: campaignKeys.transactions(_campaignId),
    queryFn: async () => [],
    enabled: false,
  });
}

export function useDiscoverCampaignQuery(id: string) {
  return useQuery({
    queryKey: ["campaigns", "discover", id],
    queryFn: () => getDiscoverCampaign(id),
    enabled: Boolean(id),
    staleTime: 60_000,
  });
}

export function useApplyOnBehalfMutation() {
  return useMutation({
    mutationFn: (pick: ApplyBehalfPick) => applyOnBehalf(pick),
  });
}

export function useCampaignCollaboratorsQuery(campaignId: string) {
  return useQuery({
    queryKey: campaignKeys.collaborators(campaignId),
    queryFn: () => getCampaignCollaborators(campaignId),
    enabled: Boolean(campaignId),
  });
}

export function useApplicationIterationsQuery(applicationId: string | undefined) {
  return useQuery({
    queryKey: campaignKeys.iterations(applicationId ?? ""),
    queryFn: () => iterationApi.byApplication(applicationId!),
    enabled: Boolean(applicationId),
  });
}

export function useApproveIterationMutation(applicationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ iterationId, feedbackNote }: { iterationId: string; feedbackNote?: string }) =>
      iterationApi.approve(iterationId, feedbackNote),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: campaignKeys.iterations(applicationId) }),
  });
}

export function useRequestRevisionMutation(applicationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ iterationId, feedbackNote }: { iterationId: string; feedbackNote?: string }) =>
      iterationApi.requestRevision(iterationId, feedbackNote),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: campaignKeys.iterations(applicationId) }),
  });
}

export function useRejectIterationMutation(applicationId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ iterationId, feedbackNote }: { iterationId: string; feedbackNote?: string }) =>
      iterationApi.reject(iterationId, feedbackNote),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: campaignKeys.iterations(applicationId) }),
  });
}
