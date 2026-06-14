import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  applicationApi,
  chatApi,
  disputeApi,
  type ApplicationDto,
  type DisputeDto,
  type DisputeReason,
  type DisputeStatus,
  type PageResponse,
  type ChatMessageDto,
  type OpenDisputeRequest,
} from "@/shared/api/backend";
import { disputeKeys } from "@/features/disputes/api/keys";
import { useCurrentUserQuery } from "@/shared/hooks/useCurrentUser";
import { getMyCampaigns } from "@/features/campaign/api/campaign-endpoints";

const CHAT_POLL_INTERVAL_MS = 5_000;

export function useMyDisputesQuery() {
  return useQuery({
    queryKey: disputeKeys.lists(),
    queryFn: () => disputeApi.mine(),
  });
}

/**
 * Returns the user's disputes joined with their underlying application so the
 * UI can surface campaign + influencer info (the dispute DTO only carries
 * applicationId).
 */
export function useMyDisputesEnrichedQuery() {
  const currentUser = useCurrentUserQuery();
  const isBrand = (currentUser.data?.brandMemberships?.length ?? 0) > 0;
  const isInfluencer = Boolean(currentUser.data?.influencerProfile);

  return useQuery({
    queryKey: ["disputes", "enriched", isBrand ? "brand" : "influencer"],
    enabled: currentUser.isSuccess && (isBrand || isInfluencer),
    queryFn: async () => {
      const disputes = await disputeApi.mine();
      if (disputes.length === 0) return [];
      let apps: ApplicationDto[] = [];
      if (isBrand) {
        const campaigns = await getMyCampaigns();
        const campaignIds = campaigns
          .map((c) => c.campaignId)
          .filter((id): id is string => Boolean(id));
        const pages = await Promise.all(
          campaignIds.map((id) => applicationApi.byCampaign(id, 1, 200))
        );
        apps = pages.flatMap((p) => p.items);
      } else if (isInfluencer) {
        const page = await applicationApi.mine(1, 200);
        apps = page.items;
      }
      const appMap = new Map(apps.map((a) => [a.id, a]));
      return disputes.map((d) => ({
        dispute: d,
        application: appMap.get(d.applicationId) ?? null,
      }));
    },
  });
}

/**
 * Returns disputes scoped to a single campaign by joining the user's disputes
 * against the campaign's applications (the dispute DTO only carries
 * applicationId, so campaign membership is derived client-side).
 */
export function useCampaignDisputesQuery(campaignId: string | null | undefined) {
  return useQuery({
    queryKey: ["disputes", "campaign", campaignId ?? "none"],
    enabled: Boolean(campaignId),
    queryFn: async () => {
      const [disputes, applicationsPage] = await Promise.all([
        disputeApi.mine(),
        applicationApi.byCampaign(campaignId!, 1, 200),
      ]);
      const apps = applicationsPage.items;
      const appMap = new Map(apps.map((a) => [a.id, a]));
      return disputes
        .filter((d) => appMap.has(d.applicationId))
        .map((d) => ({ dispute: d, application: appMap.get(d.applicationId)! }));
    },
  });
}

export function useDisputeQuery(id: string) {
  return useQuery({
    queryKey: disputeKeys.detail(id),
    queryFn: () => disputeApi.get(id),
    enabled: Boolean(id),
  });
}

/** Polls dispute chat messages every 5 seconds as a SignalR fallback. */
export function useDisputeChatMessagesQuery(
  chatId: string | null | undefined,
  page = 1,
  pageSize = 50
) {
  return useQuery<PageResponse<ChatMessageDto>>({
    queryKey: chatId
      ? [...disputeKeys.chat(chatId), { page, pageSize }]
      : ["disputes", "chat", "disabled"],
    queryFn: () => chatApi.messages(chatId!, page, pageSize),
    enabled: Boolean(chatId),
    refetchInterval: chatId ? CHAT_POLL_INTERVAL_MS : false,
    refetchIntervalInBackground: false,
  });
}

export function useSendDisputeMessageMutation(chatId: string | null | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ body, fileIds }: { body: string; fileIds?: string[] }) => {
      if (!chatId) throw new Error("chat unavailable");
      return chatApi.send(chatId, body, fileIds);
    },
    onSuccess: () => {
      if (chatId) qc.invalidateQueries({ queryKey: disputeKeys.chat(chatId) });
    },
  });
}

export function useOpenDisputeMutation() {
  const qc = useQueryClient();
  return useMutation<DisputeDto, Error, OpenDisputeRequest>({
    mutationFn: (req) => disputeApi.open(req),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: disputeKeys.lists() });
    },
  });
}

export function useResolveDisputeMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      outcome,
      resolutionNote,
    }: {
      outcome: DisputeStatus;
      resolutionNote?: string;
    }) => disputeApi.resolve(id, outcome, resolutionNote),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: disputeKeys.detail(id) });
      qc.invalidateQueries({ queryKey: disputeKeys.lists() });
    },
  });
}

export function useTakeDisputeMutation(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => disputeApi.take(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: disputeKeys.detail(id) }),
  });
}

/**
 * Returns the current user's applications eligible for opening a dispute.
 *
 * `applicationApi.mine` is influencer-only on the backend (RequireInfluencer
 * policy). For brand users we aggregate applications across every campaign
 * they own so the dropdown shows all collaborations they can dispute.
 */
export function useMyApplicationsForDisputeQuery() {
  const currentUser = useCurrentUserQuery();
  const isBrand = (currentUser.data?.brandMemberships?.length ?? 0) > 0;
  const isInfluencer = Boolean(currentUser.data?.influencerProfile);

  return useQuery<PageResponse<ApplicationDto>>({
    queryKey: ["applications", "mine", "for-dispute", isBrand ? "brand" : "influencer"],
    enabled: currentUser.isSuccess && (isBrand || isInfluencer),
    queryFn: async () => {
      if (isBrand) {
        const campaigns = await getMyCampaigns();
        const campaignIds = campaigns
          .map((c) => c.campaignId)
          .filter((id): id is string => Boolean(id));
        const pages = await Promise.all(
          campaignIds.map((id) => applicationApi.byCampaign(id, 1, 200))
        );
        const items = pages.flatMap((p) => p.items);
        return {
          items,
          page: 1,
          pageSize: items.length,
          total: items.length,
        };
      }
      return applicationApi.mine(1, 100);
    },
  });
}

export const disputeReasonOptions: { value: DisputeReason; labelKey: string }[] = [
  { value: "LateDelivery", labelKey: "disputes.reasons.lateDelivery" },
  { value: "QualityIssue", labelKey: "disputes.reasons.qualityIssue" },
  { value: "NonDelivery", labelKey: "disputes.reasons.nonDelivery" },
  { value: "CommunicationBreakdown", labelKey: "disputes.reasons.communicationBreakdown" },
  { value: "ScopeDispute", labelKey: "disputes.reasons.scopeDispute" },
  { value: "PaymentIssue", labelKey: "disputes.reasons.paymentIssue" },
  { value: "ContentViolation", labelKey: "disputes.reasons.contentViolation" },
  { value: "Other", labelKey: "disputes.reasons.other" },
];
