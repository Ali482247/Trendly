import { apiClient } from "@/shared/api/client";
import {
  applicationApi,
  brandApi,
  campaignApi,
  type ApplicationDto,
  type CampaignDto,
  type UpsertCampaignRequest,
} from "@/shared/api/backend";

export interface ApplyBehalfPick {
  campaignId: string;
  influencerProfileId: string;
  message?: string;
}

export async function applyOnBehalf(pick: ApplyBehalfPick): Promise<ApplicationDto> {
  return applicationApi.applyBehalf(pick.campaignId, pick.influencerProfileId, pick.message);
}

export async function getDiscoverCampaign(id: string): Promise<CampaignDto> {
  return campaignApi.get(id);
}
import {
  InviteStatus,
  RequestStatus,
  CampaignStatus,
  CampaignModelType,
  SearchMode,
  AudienceGender,
} from "@/features/campaign/types";
import type {
  Campaign,
  SaveDraftResponse,
  PublishCampaignResponse,
  CampaignRequest,
  CampaignInvite,
} from "@/features/campaign/types";

const BASE = "/api/v1/campaigns";

async function resolvePrimaryBrandId(): Promise<string> {
  const brands = await brandApi.list();
  if (!brands || brands.length === 0) {
    throw new Error("campaign.no_brand");
  }
  return brands[0].id;
}

function toUpsertRequest(c: Campaign, brandProfileId: string): UpsertCampaignRequest {
  return {
    brandProfileId,
    name: c.campaignName ?? null,
    description: c.brandDescription ?? null,
    goal: (c.goals?.[0] ?? null) as UpsertCampaignRequest["goal"],
    platforms: c.platforms ?? [],
    contentTypes: c.contentTypes ?? [],
    searchMode: (c.searchMode ?? null) as UpsertCampaignRequest["searchMode"],
    searchCountry: (c.targetCountry?.[0] ?? null) as UpsertCampaignRequest["searchCountry"],
    searchLanguages: c.audienceLanguage ?? [],
    searchRegions: c.regions ?? [],
    searchGender: (c.audienceGender ?? null) as UpsertCampaignRequest["searchGender"],
    searchAgeFrom: c.audienceAgeMin ?? null,
    searchAgeTo: c.audienceAgeMax ?? null,
    searchEngagementRate: c.minEr ?? null,
    searchRating: c.minRating ?? null,
    searchNicheIds: (c.niche ?? []).filter(isUuid),
    keyTalkingPoints: c.keyTalkingPoints ?? [],
    additionalInstructions: c.instructions ?? null,
    materialFileIds: c.materialFileIds ?? [],
    campaignModel: (c.campaignModel ?? null) as UpsertCampaignRequest["campaignModel"],
    budget: c.totalBudget ?? null,
    barterProduct: c.barterProductDesc ?? null,
    barterRetailPrice: c.barterRetailPrice ?? null,
    paymentAfterPublication: c.paymentAfterPublication ?? false,
    invoiceText: c.invoiceText ?? null,
    draftDueDate: c.draftDueDate ?? null,
    postingDate: c.postingDate ?? null,
  };
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export async function saveCampaignDraft(body: Campaign): Promise<SaveDraftResponse> {
  const brandProfileId = await resolvePrimaryBrandId();
  const dto = await campaignApi.create(toUpsertRequest(body, brandProfileId));
  return { campaignId: dto.id, message: "ok" };
}

export async function publishCampaign(body: Campaign): Promise<PublishCampaignResponse> {
  const brandProfileId = await resolvePrimaryBrandId();
  const created = body.campaignId
    ? await campaignApi.update(body.campaignId, toUpsertRequest(body, brandProfileId))
    : await campaignApi.create(toUpsertRequest(body, brandProfileId));
  const published = await campaignApi.publish(created.id);
  return { campaignId: published.id, message: "ok" };
}

export async function cancelCampaign(campaignId: string): Promise<void> {
  await campaignApi.cancel(campaignId);
}

export async function completeCampaign(campaignId: string): Promise<void> {
  await campaignApi.complete(campaignId);
}

export async function getMyCampaigns(): Promise<Campaign[]> {
  const page = await apiClient<{ items: CampaignDto[] }>(BASE);
  return (page.items ?? []).map(dtoToCampaign);
}

function dtoToCampaign(c: CampaignDto): Campaign {
  return {
    campaignId: c.id,
    campaignName: c.name ?? "",
    companyName: "",
    brandDescription: c.description ?? "",
    status: (c.status as CampaignStatus | undefined) ?? undefined,
    goals: c.goal ? [c.goal] : [],
    platforms: c.platforms ?? [],
    contentTypes: c.contentTypes ?? [],
    searchMode: (c.searchMode as SearchMode | undefined) ?? undefined,
    targetCountry: c.searchCountry ? [c.searchCountry] : [],
    regions: c.searchRegions ?? [],
    audienceLanguage: c.searchLanguages ?? [],
    niche: c.searchNicheIds ?? [],
    audienceGender: (c.searchGender as AudienceGender | undefined) ?? undefined,
    audienceAgeMin: c.searchAgeFrom ?? undefined,
    audienceAgeMax: c.searchAgeTo ?? undefined,
    minEr: c.searchEngagementRate ?? null,
    minRating: c.searchRating ?? null,
    influencerProfession: c.searchProfession ?? undefined,
    keyTalkingPoints: c.keyTalkingPoints ?? [],
    instructions: c.additionalInstructions ?? undefined,
    doDontList: { do: c.doList ?? [], dont: c.dontList ?? [] },
    materialFileIds: c.materialFileIds ?? [],
    campaignModel: (c.campaignModel as CampaignModelType | undefined) ?? undefined,
    totalBudget: c.budget ?? undefined,
    barterProductDesc: c.barterProduct ?? undefined,
    barterRetailPrice: c.barterRetailPrice ?? null,
    paymentAfterPublication: c.paymentAfterPublication ?? false,
    invoiceText: c.invoiceText ?? undefined,
    draftDueDate: c.draftDueDate ?? null,
    postingDate: c.postingDate ?? null,
  };
}

function mapRequestStatus(s: ApplicationDto["status"]): RequestStatus {
  switch (s) {
    case "Accepted":
      return RequestStatus.Accepted;
    case "Rejected":
      return RequestStatus.Rejected;
    case "Withdrawn":
      return RequestStatus.Withdrawn;
    case "Completed":
      return RequestStatus.Completed;
    default:
      return RequestStatus.Pending;
  }
}

function mapInviteStatus(s: ApplicationDto["status"]): InviteStatus {
  switch (s) {
    case "Accepted":
      return InviteStatus.Accepted;
    case "Rejected":
      return InviteStatus.Declined;
    case "Withdrawn":
      return InviteStatus.Withdrawn;
    case "Completed":
      return InviteStatus.Completed;
    default:
      return InviteStatus.Pending;
  }
}

function applicationToRequest(a: ApplicationDto): CampaignRequest {
  const platform = a.influencerPlatform ? a.influencerPlatform.toLowerCase() : undefined;
  return {
    requestId: a.id,
    campaignId: a.campaignId,
    message: a.message,
    status: mapRequestStatus(a.status),
    createdAt: a.createdAt,
    influencer: {
      influencerId: a.influencerProfileId,
      name: a.influencerFullName ?? undefined,
      username: a.influencerHandle ?? undefined,
      avatarUrl: a.influencerAvatarUrl ?? undefined,
      followerCount: a.influencerFollowerCount ?? undefined,
      engagementRate: a.influencerEngagementRate ?? undefined,
      platform,
    },
  };
}

function applicationToInvite(a: ApplicationDto): CampaignInvite {
  const platform = a.influencerPlatform ? a.influencerPlatform.toLowerCase() : undefined;
  return {
    inviteId: a.id,
    campaignId: a.campaignId,
    status: mapInviteStatus(a.status),
    createdAt: a.createdAt,
    influencer: {
      influencerId: a.influencerProfileId,
      name: a.influencerFullName ?? undefined,
      username: a.influencerHandle ?? undefined,
      avatarUrl: a.influencerAvatarUrl ?? undefined,
      followerCount: a.influencerFollowerCount ?? undefined,
      engagementRate: a.influencerEngagementRate ?? undefined,
      platforms: platform ? [platform] : [],
      isRegistered: a.influencerSource === "Claimed",
    },
  };
}

export async function getCampaignRequests(campaignId: string): Promise<CampaignRequest[]> {
  const page = await applicationApi.byCampaign(campaignId, 1, 100);
  return page.items.filter((a) => a.direction === "InfluencerApplied").map(applicationToRequest);
}

export async function updateRequestStatus(
  _campaignId: string,
  applicationId: string,
  status: RequestStatus
): Promise<void> {
  if (status === RequestStatus.Accepted) await applicationApi.accept(applicationId);
  else if (status === RequestStatus.Rejected) await applicationApi.reject(applicationId);
}

export async function getCampaignInvites(campaignId: string): Promise<CampaignInvite[]> {
  const page = await applicationApi.byCampaign(campaignId, 1, 100);
  return page.items.filter((a) => a.direction === "BrandInvited").map(applicationToInvite);
}

export interface InvitePick {
  influencerProfileId?: string | null;
  influencerUserId?: string | null;
  instagramUsername?: string | null;
}

export interface SendInvitesResponse {
  message: string;
  details: string[];
}

export async function sendCampaignInvites(
  campaignId: string,
  picks: InvitePick[]
): Promise<SendInvitesResponse> {
  const details: string[] = [];
  for (const pick of picks) {
    const profileId = pick.influencerProfileId;
    const label = pick.instagramUsername ?? pick.influencerUserId ?? "unknown";
    if (!profileId) {
      details.push(`Skipped ${label} - no influencer profile id (not on Trendly yet)`);
      continue;
    }
    try {
      await applicationApi.invite(campaignId, profileId);
    } catch (err) {
      details.push(`Failed ${label}: ${(err as { message?: string }).message ?? "error"}`);
    }
  }
  return { message: "ok", details };
}

export async function cancelInvite(inviteId: string): Promise<void> {
  await applicationApi.withdraw(inviteId);
}

// Returns every Accepted/Completed application on this campaign as a single
// list, regardless of whether it started as an influencer-applied request or a
// brand-issued invite. This is the surface the Content tab works against:
// each entry is a collaborator producing iterations.
export interface CampaignCollaborator {
  applicationId: string;
  influencerProfileId: string;
  status: ApplicationDto["status"];
  direction: ApplicationDto["direction"];
  maxIterations: number;
  influencer: {
    name: string;
    username?: string;
    avatarUrl?: string;
    followerCount?: number;
    engagementRate?: number;
  };
}

export async function getCampaignCollaborators(
  campaignId: string
): Promise<CampaignCollaborator[]> {
  const page = await applicationApi.byCampaign(campaignId, 1, 100);
  return page.items
    .filter((a) => a.status === "Accepted" || a.status === "Completed")
    .map<CampaignCollaborator>((a) => ({
      applicationId: a.id,
      influencerProfileId: a.influencerProfileId,
      status: a.status,
      direction: a.direction,
      maxIterations: a.maxIterations,
      influencer: {
        name: a.influencerFullName ?? a.influencerHandle ?? "",
        username: a.influencerHandle ?? undefined,
        avatarUrl: a.influencerAvatarUrl ?? undefined,
        followerCount: a.influencerFollowerCount ?? undefined,
        engagementRate: a.influencerEngagementRate ?? undefined,
      },
    }));
}
