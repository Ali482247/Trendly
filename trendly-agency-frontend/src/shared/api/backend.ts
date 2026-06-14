import { apiClient } from "@/shared/api/client";
import type {
  UserDto,
  BrandAccountType,
  BrandMemberRole,
  Locale,
} from "@/shared/types/current-user";

export type { BrandAccountType, BrandMemberRole, Locale };

const V1 = "/api/v1";
const ME = `${V1}/users/me`;

export interface PageResponse<T> {
  page: number;
  pageSize: number;
  total: number;
  items: T[];
}

function qs(params: Record<string, unknown>): string {
  const parts: string[] = [];
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null) continue;
    if (Array.isArray(v))
      v.forEach((item) => parts.push(`${k}=${encodeURIComponent(String(item))}`));
    else parts.push(`${k}=${encodeURIComponent(String(v))}`);
  }
  return parts.length ? `?${parts.join("&")}` : "";
}

export interface CategoryDto {
  id: string;
  name: string;
  nameUz: string;
  nameRu: string;
  nameEn: string;
}

export interface CategoryListQuery {
  /** Override the locale for the resolved `name` field (uz/ru/en). Optional - defaults to Accept-Language header. */
  lang?: "uz" | "ru" | "en";
  /** Substring filter against any localized name (case-insensitive). */
  search?: string;
}

export const categoryApi = {
  list: (q: CategoryListQuery = {}) =>
    apiClient<CategoryDto[]>(`${V1}/categories${qs(q as Record<string, unknown>)}`, {
      skipAuth: true,
    }),
};

export type InvitationStatus = "Pending" | "Accepted" | "Declined" | "Expired" | "Revoked";

export interface BrandDto {
  id: string;
  brandName: string;
  accountType: BrandAccountType;
  profilePictureUrl: string | null;
  createdAt: string;
}

export interface BrandMemberDto {
  id: string;
  userId: string;
  fullName: string;
  email: string | null;
  role: BrandMemberRole;
  joinedAt: string;
  leftAt: string | null;
}

export interface BrandInvitationDto {
  id: string;
  brandProfileId: string;
  brandName: string;
  email: string;
  role: BrandMemberRole;
  status: InvitationStatus;
  expiresAt: string;
  createdAt: string;
  token?: string;
}

export interface UpdateBrandRequest {
  brandName?: string;
  accountType?: BrandAccountType;
  profilePictureFileId?: string;
}

export interface CreateInvitationRequest {
  email: string;
  role?: BrandMemberRole;
}

export const brandApi = {
  list: () => apiClient<BrandDto[]>(`${V1}/brands`),
  get: (brandId: string) => apiClient<BrandDto>(`${V1}/brands/${brandId}`),
  update: (brandId: string, body: UpdateBrandRequest) =>
    apiClient<BrandDto>(`${V1}/brands/${brandId}`, { method: "PATCH", body: JSON.stringify(body) }),

  listMembers: (brandId: string) => apiClient<BrandMemberDto[]>(`${V1}/brands/${brandId}/members`),
  updateMemberRole: (brandId: string, memberUserId: string, role: BrandMemberRole) =>
    apiClient<BrandMemberDto>(`${V1}/brands/${brandId}/members/${memberUserId}/role`, {
      method: "PATCH",
      body: JSON.stringify({ role }),
    }),
  removeMember: (brandId: string, memberUserId: string) =>
    apiClient<void>(`${V1}/brands/${brandId}/members/${memberUserId}`, { method: "DELETE" }),

  listInvitations: (brandId: string) =>
    apiClient<BrandInvitationDto[]>(`${V1}/brands/${brandId}/invitations`),
  createInvitation: (brandId: string, body: CreateInvitationRequest) =>
    apiClient<BrandInvitationDto>(`${V1}/brands/${brandId}/invitations`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  revokeInvitation: (brandId: string, invitationId: string) =>
    apiClient<void>(`${V1}/brands/${brandId}/invitations/${invitationId}`, { method: "DELETE" }),

  acceptInvitation: (token: string) =>
    apiClient<BrandDto>(`${V1}/brands/invitations/accept`, {
      method: "POST",
      body: JSON.stringify({ token }),
    }),
  declineInvitation: (token: string) =>
    apiClient<void>(`${V1}/brands/invitations/decline`, {
      method: "POST",
      body: JSON.stringify({ token }),
    }),
};

export type SpecialCategory =
  | "None"
  | "Alcohol"
  | "Tobacco"
  | "Gambling"
  | "Adult"
  | "Political"
  | "Pharmaceutical"
  | "Financial";

export interface CompanyProfileDto {
  id: string;
  brandProfileId: string;
  categoryId: string | null;
  name: string;
  description: string | null;
  specialCategory: SpecialCategory;
  websiteUrl: string | null;
  products: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateCompanyProfileRequest {
  brandProfileId: string;
  categoryId?: string | null;
  name: string;
  description?: string | null;
  specialCategory?: SpecialCategory;
  websiteUrl?: string | null;
  products?: string[];
}

export interface UpdateCompanyProfileRequest {
  categoryId?: string | null;
  name?: string;
  description?: string | null;
  specialCategory?: SpecialCategory;
  websiteUrl?: string | null;
  products?: string[];
}

export const companyApi = {
  list: (brandId: string) =>
    apiClient<CompanyProfileDto[]>(`${V1}/company-profiles?brandId=${encodeURIComponent(brandId)}`),
  get: (id: string) => apiClient<CompanyProfileDto>(`${V1}/company-profiles/${id}`),
  create: (body: CreateCompanyProfileRequest) =>
    apiClient<CompanyProfileDto>(`${V1}/company-profiles`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  update: (id: string, body: UpdateCompanyProfileRequest) =>
    apiClient<CompanyProfileDto>(`${V1}/company-profiles/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  remove: (id: string) => apiClient<void>(`${V1}/company-profiles/${id}`, { method: "DELETE" }),
};

export type CampaignStatus = "Draft" | "Active" | "Paused" | "Completed" | "Cancelled";
export type CampaignVisibility = "Public" | "Private";
export type CampaignGoal =
  | "BrandAwareness"
  | "LeadGeneration"
  | "Sales"
  | "AppInstalls"
  | "Engagement"
  | "Traffic"
  | "ContentCreation";
export type SearchMode = "Influencers" | "Audience" | "Both";
export type SearchGender = "Male" | "Female" | "All";
export type CampaignModel = "Fixed" | "Performance" | "Barter" | "Hybrid";
export type ActionType = "Click" | "Purchase" | "Signup" | "View" | "Install" | "Follow";
export type KpiType =
  | "Views"
  | "Likes"
  | "Conversions"
  | "Clicks"
  | "Followers"
  | "Purchases"
  | "Impressions"
  | "Reach";
export type Country = "Uzbekistan";
export type Region =
  | "TashkentCity"
  | "TashkentRegion"
  | "Samarkand"
  | "Bukhara"
  | "Fergana"
  | "Andijan"
  | "Namangan"
  | "Kashkadarya"
  | "Surkhandarya";

export interface CampaignDto {
  id: string;
  brandProfileId: string;
  brandName?: string | null;
  companyProfileId: string | null;
  coverFileId: string | null;
  coverUrl: string | null;
  name: string | null;
  description: string | null;
  status: CampaignStatus;
  visibility: CampaignVisibility;

  goal: CampaignGoal | null;
  platforms: string[];
  contentTypes: string[];

  searchMode: SearchMode | null;
  searchCountry: Country | null;
  searchLanguages: string[];
  searchRegions: string[];
  searchGender: SearchGender | null;
  searchAgeFrom: number | null;
  searchAgeTo: number | null;
  searchProfession: string | null;
  searchEngagementRate: number | null;
  searchRating: number | null;
  searchNicheIds: string[];

  keyTalkingPoints: string[];
  additionalInstructions: string | null;
  platformInstructions: unknown;
  doList: string[];
  dontList: string[];
  materialFileIds: string[];

  toneOfVoice: string | null;
  visualsDoList: string[];
  visualsDontList: string[];
  colorPalette: string[];
  brandGuideMood: string | null;
  extraNotes: string | null;

  campaignModel: CampaignModel | null;
  budget: number | null;
  currency: string;
  bid: number | null;
  actionType: ActionType | null;
  barterProduct: string | null;
  barterRetailPrice: number | null;
  paymentAfterPublication: boolean;

  summary: string | null;
  kpiType: KpiType | null;
  kpiTargetValue: number | null;
  kpiActions: string[];
  invoiceText: string | null;

  defaultMaxIterations: number;

  draftDueDate: string | null;
  postingDate: string | null;
  startAt: string | null;
  endAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type UpsertCampaignRequest = Partial<
  Omit<CampaignDto, "id" | "status" | "createdAt" | "updatedAt" | "coverUrl">
> & {
  brandProfileId: string;
};

export interface CampaignListQuery {
  brandProfileId?: string;
  status?: CampaignStatus;
  page?: number;
  pageSize?: number;
}

export interface CampaignDiscoveryQuery {
  goal?: CampaignGoal;
  platform?: string;
  categoryIds?: string[];
  page?: number;
  pageSize?: number;
}

export const campaignApi = {
  mine: (q: CampaignListQuery = {}) =>
    apiClient<PageResponse<CampaignDto>>(`${V1}/campaigns${qs(q as Record<string, unknown>)}`),
  discover: (q: CampaignDiscoveryQuery = {}) =>
    apiClient<PageResponse<CampaignDto>>(
      `${V1}/campaigns/discover${qs(q as Record<string, unknown>)}`,
      {
        skipAuth: true,
      }
    ),
  get: (id: string) => apiClient<CampaignDto>(`${V1}/campaigns/${id}`),
  create: (body: UpsertCampaignRequest) =>
    apiClient<CampaignDto>(`${V1}/campaigns`, { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: UpsertCampaignRequest) =>
    apiClient<CampaignDto>(`${V1}/campaigns/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  remove: (id: string) => apiClient<void>(`${V1}/campaigns/${id}`, { method: "DELETE" }),
  publish: (id: string) =>
    apiClient<CampaignDto>(`${V1}/campaigns/${id}/publish`, { method: "POST" }),
  pause: (id: string) => apiClient<CampaignDto>(`${V1}/campaigns/${id}/pause`, { method: "POST" }),
  resume: (id: string) =>
    apiClient<CampaignDto>(`${V1}/campaigns/${id}/resume`, { method: "POST" }),
  cancel: (id: string) =>
    apiClient<CampaignDto>(`${V1}/campaigns/${id}/cancel`, { method: "POST" }),
  complete: (id: string) =>
    apiClient<CampaignDto>(`${V1}/campaigns/${id}/complete`, { method: "POST" }),
};

export type ApplicationDirection = "InfluencerApplied" | "BrandInvited";
export type ApplicationStatus = "Pending" | "Accepted" | "Rejected" | "Withdrawn" | "Completed";

export interface ApplicationDto {
  id: string;
  campaignId: string;
  campaignName: string | null;
  influencerProfileId: string;
  influencerFullName: string | null;
  influencerHandle: string | null;
  influencerPlatform: SocialProvider | null;
  influencerAvatarUrl: string | null;
  influencerFollowerCount: number | null;
  /** Decimal fraction (0.019807 → 1.98%). Multiply by 100 when displaying. */
  influencerEngagementRate: number | null;
  influencerSource: "Discovered" | "Claimed";
  direction: ApplicationDirection;
  status: ApplicationStatus;
  maxIterations: number;
  message: string | null;
  respondedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export const applicationApi = {
  apply: (campaignId: string, message?: string) =>
    apiClient<ApplicationDto>(`${V1}/applications/apply`, {
      method: "POST",
      body: JSON.stringify({ campaignId, message }),
    }),
  applyBehalf: (campaignId: string, influencerProfileId: string, message?: string) =>
    apiClient<ApplicationDto>(`${V1}/applications/apply-behalf`, {
      method: "POST",
      body: JSON.stringify({ campaignId, influencerProfileId, message }),
    }),
  invite: (campaignId: string, influencerProfileId: string, message?: string) =>
    apiClient<ApplicationDto>(`${V1}/applications/invite`, {
      method: "POST",
      body: JSON.stringify({ campaignId, influencerProfileId, message }),
    }),
  get: (id: string) => apiClient<ApplicationDto>(`${V1}/applications/${id}`),
  mine: (page = 1, pageSize = 20) =>
    apiClient<PageResponse<ApplicationDto>>(
      `${V1}/applications/mine?page=${page}&pageSize=${pageSize}`
    ),
  byCampaign: (campaignId: string, page = 1, pageSize = 20) =>
    apiClient<PageResponse<ApplicationDto>>(
      `${V1}/applications/by-campaign/${campaignId}?page=${page}&pageSize=${pageSize}`
    ),
  accept: (id: string) =>
    apiClient<ApplicationDto>(`${V1}/applications/${id}/accept`, { method: "POST" }),
  reject: (id: string) =>
    apiClient<ApplicationDto>(`${V1}/applications/${id}/reject`, { method: "POST" }),
  withdraw: (id: string) =>
    apiClient<ApplicationDto>(`${V1}/applications/${id}/withdraw`, { method: "POST" }),
  complete: (id: string) =>
    apiClient<ApplicationDto>(`${V1}/applications/${id}/complete`, { method: "POST" }),
};

export type IterationStatus = "Draft" | "Submitted" | "RevisionRequested" | "Approved" | "Rejected";

export type FileType = "Image" | "Video" | "Document" | "Audio";

export interface ContentDto {
  id: string;
  iterationId: string;
  fileId: string;
  fileUrl: string | null;
  fileName: string | null;
  mimeType: string | null;
  fileType: FileType | null;
  caption: string | null;
  publishedUrl: string | null;
  publishedAt: string | null;
  createdAt: string;
}

export interface IterationDto {
  id: string;
  applicationId: string;
  round: number;
  status: IterationStatus;
  submissionNote: string | null;
  feedbackNote: string | null;
  submittedAt: string | null;
  respondedAt: string | null;
  createdAt: string;
  updatedAt: string;
  contents: ContentDto[];
}

export const iterationApi = {
  byApplication: (applicationId: string) =>
    apiClient<IterationDto[]>(`${V1}/iterations/by-application/${applicationId}`),
  get: (id: string) => apiClient<IterationDto>(`${V1}/iterations/${id}`),
  start: (applicationId: string) =>
    apiClient<IterationDto>(`${V1}/iterations/start/${applicationId}`, { method: "POST" }),
  submit: (id: string, submissionNote?: string, fileIds?: string[]) =>
    apiClient<IterationDto>(`${V1}/iterations/${id}/submit`, {
      method: "POST",
      body: JSON.stringify({ submissionNote, fileIds }),
    }),
  approve: (id: string, feedbackNote?: string) =>
    apiClient<IterationDto>(`${V1}/iterations/${id}/approve`, {
      method: "POST",
      body: JSON.stringify({ feedbackNote }),
    }),
  requestRevision: (id: string, feedbackNote?: string) =>
    apiClient<IterationDto>(`${V1}/iterations/${id}/request-revision`, {
      method: "POST",
      body: JSON.stringify({ feedbackNote }),
    }),
  reject: (id: string, feedbackNote?: string) =>
    apiClient<IterationDto>(`${V1}/iterations/${id}/reject`, {
      method: "POST",
      body: JSON.stringify({ feedbackNote }),
    }),
  addContent: (iterationId: string, fileId: string, caption?: string, publishedUrl?: string) =>
    apiClient<ContentDto>(`${V1}/iterations/${iterationId}/contents`, {
      method: "POST",
      body: JSON.stringify({ fileId, caption, publishedUrl }),
    }),
  removeContent: (contentId: string) =>
    apiClient<void>(`${V1}/iterations/contents/${contentId}`, { method: "DELETE" }),
};

export type DisputeReason =
  | "LateDelivery"
  | "QualityIssue"
  | "NonDelivery"
  | "CommunicationBreakdown"
  | "ScopeDispute"
  | "PaymentIssue"
  | "ContentViolation"
  | "Other";

export type DisputeStatus =
  | "Open"
  | "UnderReview"
  | "ResolvedForInitiator"
  | "ResolvedForRespondent"
  | "Cancelled";

export interface DisputeDto {
  id: string;
  applicationId: string;
  initiatorUserId: string;
  respondentUserId: string | null;
  resolvedByUserId: string | null;
  reason: DisputeReason;
  details: string | null;
  status: DisputeStatus;
  resolutionNote: string | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
  chatId: string | null;
}

export interface OpenDisputeRequest {
  applicationId: string;
  reason: DisputeReason;
  details?: string;
  fileIds?: string[];
}

export const disputeApi = {
  open: (req: OpenDisputeRequest) =>
    apiClient<DisputeDto>(`${V1}/disputes`, { method: "POST", body: JSON.stringify(req) }),
  mine: () => apiClient<DisputeDto[]>(`${V1}/disputes/mine`),
  get: (id: string) => apiClient<DisputeDto>(`${V1}/disputes/${id}`),
  take: (id: string) => apiClient<DisputeDto>(`${V1}/disputes/${id}/take`, { method: "POST" }),
  resolve: (id: string, outcome: DisputeStatus, resolutionNote?: string) =>
    apiClient<DisputeDto>(`${V1}/disputes/${id}/resolve`, {
      method: "POST",
      body: JSON.stringify({ outcome, resolutionNote }),
    }),
};

export type ChatType = "Direct" | "Application" | "Dispute";
export type ChatMemberRole = "Participant" | "Moderator";
export type ChatMessageKind = "User" | "System";

export interface ChatMemberSummaryDto {
  userId: string;
  role: ChatMemberRole;
  displayName: string | null;
  avatarUrl: string | null;
  lastReadAt: string | null;
}

export interface ChatSummaryDto {
  id: string;
  type: ChatType;
  applicationId: string | null;
  disputeId: string | null;
  lastMessagePreview: string | null;
  lastMessageAt: string | null;
  unreadCount: number;
  members: ChatMemberSummaryDto[];
  createdAt: string;
  updatedAt: string;
}

export interface ChatFileDto {
  id: string;
  fileId: string;
  url: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}

export interface ChatMessageDto {
  id: string;
  chatId: string;
  senderUserId: string | null;
  senderName: string | null;
  type: ChatMessageKind;
  body: string;
  files: ChatFileDto[];
  editedAt: string | null;
  deletedAt: string | null;
  createdAt: string;
}

export const chatApi = {
  mine: () => apiClient<ChatSummaryDto[]>(`${V1}/chats`),
  get: (id: string) => apiClient<ChatSummaryDto>(`${V1}/chats/${id}`),
  messages: (id: string, page = 1, pageSize = 30) =>
    apiClient<PageResponse<ChatMessageDto>>(
      `${V1}/chats/${id}/messages?page=${page}&pageSize=${pageSize}`
    ),
  send: (id: string, body: string, fileIds?: string[]) =>
    apiClient<ChatMessageDto>(`${V1}/chats/${id}/messages`, {
      method: "POST",
      body: JSON.stringify({ body, fileIds }),
    }),
  markRead: (id: string) => apiClient<void>(`${V1}/chats/${id}/read`, { method: "POST" }),
};

export type Gender = "Male" | "Female" | "Other" | "Undisclosed";
export type InfluencerSource = "Discovered" | "Claimed";
export type SocialProvider =
  | "Facebook"
  | "Google"
  | "Telegram"
  | "Instagram"
  | "YouTube"
  | "TikTok";

export interface SocialAccountSummaryDto {
  id: string;
  provider: SocialProvider;
  handle: string;
  isPrimary: boolean;
  followerCount: number | null;
  followingCount: number | null;
  postCount: number | null;
  averageLikes: number | null;
  averageComments: number | null;
  engagementRate: number | null;
  lastSyncedAt: string | null;
}

export interface InfluencerSummaryDto {
  id: string;
  userId: string | null;
  fullName: string;
  bio: string | null;
  gender: Gender | null;
  country: Country | null;
  city: Region | null;
  languages: string[];
  source: InfluencerSource;
  profilePictureUrl: string | null;
  categoryIds: string[];
  dateOfBirth: string | null;
  socialAccounts: SocialAccountSummaryDto[];
}

export interface UpdateInfluencerProfileRequest {
  fullName?: string;
  bio?: string | null;
  gender?: Gender;
  country?: Country;
  city?: Region;
  languages?: string[];
  dateOfBirth?: string | null;
  profilePictureFileId?: string;
  categoryIds?: string[];
}

export interface InfluencerDiscoveryQuery {
  search?: string;
  country?: Country;
  region?: Region;
  gender?: Gender;
  source?: InfluencerSource;
  categoryIds?: string[];
  minFollowers?: number;
  maxFollowers?: number;
  minAge?: number;
  maxAge?: number;
  minEngagementRate?: number;
  maxEngagementRate?: number;
  /** Limit to profiles linked to any of the listed providers. */
  socialNetworks?: SocialProvider[];
  page?: number;
  pageSize?: number;
}

export const influencerApi = {
  me: () => apiClient<InfluencerSummaryDto>(`${V1}/influencers/me`),
  updateMe: (body: UpdateInfluencerProfileRequest) =>
    apiClient<InfluencerSummaryDto>(`${V1}/influencers/me`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  get: (id: string) => apiClient<InfluencerSummaryDto>(`${V1}/influencers/${id}`),
  discover: (q: InfluencerDiscoveryQuery = {}) =>
    apiClient<PageResponse<InfluencerSummaryDto>>(
      `${V1}/influencers/discover${qs(q as Record<string, unknown>)}`
    ),
  recommended: (limit = 10) =>
    apiClient<InfluencerSummaryDto[]>(`${V1}/influencers/recommended?limit=${limit}`, {
      skipAuth: true,
    }),
  recent: (limit = 10) =>
    apiClient<InfluencerSummaryDto[]>(`${V1}/influencers/recent?limit=${limit}`, {
      skipAuth: true,
    }),
};

export interface InfluencerFolderDto {
  id: string;
  brandProfileId: string;
  name: string;
  influencerCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface InfluencerFolderItemDto {
  id: string;
  folderId: string;
  influencerProfileId: string;
  note: string | null;
  addedAt: string;
  influencer: InfluencerSummaryDto;
}

export const influencerFolderApi = {
  list: (brandId: string) =>
    apiClient<InfluencerFolderDto[]>(`${V1}/influencer-folders?brandId=${brandId}`),
  create: (brandId: string, body: { name: string }) =>
    apiClient<InfluencerFolderDto>(`${V1}/influencer-folders?brandId=${brandId}`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  rename: (folderId: string, body: { name: string }) =>
    apiClient<InfluencerFolderDto>(`${V1}/influencer-folders/${folderId}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  remove: (folderId: string) =>
    apiClient<void>(`${V1}/influencer-folders/${folderId}`, { method: "DELETE" }),
  listItems: (brandId: string, folderId?: string) =>
    apiClient<InfluencerFolderItemDto[]>(
      `${V1}/influencer-folders/items${qs({ brandId, folderId })}`
    ),
  addItem: (folderId: string, body: { influencerProfileId: string; note?: string | null }) =>
    apiClient<InfluencerFolderItemDto>(`${V1}/influencer-folders/${folderId}/items`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  removeItem: (folderId: string, influencerProfileId: string) =>
    apiClient<void>(`${V1}/influencer-folders/${folderId}/items/${influencerProfileId}`, {
      method: "DELETE",
    }),
  setItems: (folderId: string, body: { influencerProfileIds: string[] }) =>
    apiClient<InfluencerFolderItemDto[]>(`${V1}/influencer-folders/${folderId}/items`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),
};

export interface ConnectSocialAccountRequest {
  provider: SocialProvider;
  externalId: string;
  handle: string;
  accessToken?: string;
  refreshToken?: string;
  tokenExpiresAt?: string;
  scopes?: string;
  isPrimary?: boolean;
}

export interface SocialAccountDto {
  id: string;
  influencerProfileId: string;
  provider: SocialProvider;
  externalId: string;
  handle: string;
  isPrimary: boolean;
  lastSyncedAt: string | null;
}

export type SsoProvider = "OneId" | "Eri" | "Google" | "Telegram" | "Apple";

export interface SsoConnectionDto {
  id: string;
  provider: SsoProvider;
  externalId: string;
  email: string | null;
  displayName: string | null;
  lastUsedAt: string | null;
  createdAt: string;
}

export interface UpsertSsoConnectionRequest {
  provider: SsoProvider;
  externalId: string;
  email?: string;
  displayName?: string;
}

export interface OAuthStartResponse {
  url: string;
}

export const socialApi = {
  listAccounts: () => apiClient<SocialAccountDto[]>(`${V1}/social/accounts`),
  connect: (body: ConnectSocialAccountRequest) =>
    apiClient<SocialAccountDto>(`${V1}/social/accounts/connect`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  disconnect: (id: string) => apiClient<void>(`${V1}/social/accounts/${id}`, { method: "DELETE" }),

  /**
   * Provider-agnostic OAuth bootstrap. The FE redirects the user to the returned URL;
   * after consent the BE exchanges the code, persists the SocialAccount, and redirects
   * back to {returnTo}?connected={provider}&status={ok|error}. Defaults returnTo to /profile.
   */
  oauthStart: (provider: SocialProvider, returnTo?: string) =>
    apiClient<OAuthStartResponse>(
      `${V1}/social/oauth/${provider.toLowerCase()}/start${returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : ""}`
    ),

  listSso: () => apiClient<SsoConnectionDto[]>(`${V1}/social/sso`),
  upsertSso: (body: UpsertSsoConnectionRequest) =>
    apiClient<SsoConnectionDto>(`${V1}/social/sso`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  removeSso: (id: string) => apiClient<void>(`${V1}/social/sso/${id}`, { method: "DELETE" }),
};

export const meApi = {
  get: () => apiClient<UserDto>(ME),
  updateLocale: (locale: Locale) =>
    apiClient<UserDto>(`${ME}/locale`, {
      method: "PATCH",
      body: JSON.stringify({ locale }),
    }),
};
