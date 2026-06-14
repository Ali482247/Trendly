export interface CampaignCardData {
  id: string;
  name: string;
  startDate: string;
  budget: string;
  periodStart: string;
  periodEnd: string;
}

// Wire values mirror the backend enums in trendly-backend/Models/Enums.cs.
// The backend's lenient converter is case-insensitive, but we use PascalCase
// here so == comparisons against API responses (which serialize PascalCase)
// hit without a normalization pass.

export enum CampaignStatus {
  Draft = "Draft",
  Active = "Active",
  Paused = "Paused",
  Completed = "Completed",
  Cancelled = "Cancelled",
}

export enum SearchMode {
  Influencers = "Influencers",
  Audience = "Audience",
  Both = "Both",
}

export enum AudienceGender {
  Male = "Male",
  Female = "Female",
  All = "All",
}

export enum CampaignModelType {
  Fixed = "Fixed",
  Performance = "Performance",
  Barter = "Barter",
  Hybrid = "Hybrid",
}

export type CampaignModel = CampaignModelType;
export type ActionType = "reels" | "personalized" | "ads_1" | "ads_2";

export interface Campaign {
  campaignId?: string;
  userId?: string;

  companyName: string;
  brandDescription: string;
  categoryId?: string;
  websiteSocials?: string[];
  specialCategories?: string[];
  brandProducts?: string[];

  campaignName: string;
  status?: CampaignStatus;
  goals?: string[];
  goalsDescription?: string;
  contentTypes?: string[];
  platforms?: string[];
  language?: string;

  searchMode?: SearchMode;
  targetCountry?: string[];
  regions?: string[];
  audienceLanguage?: string[];
  niche?: string[];
  audienceGender?: AudienceGender;
  audienceAgeMin?: number;
  audienceAgeMax?: number;
  minEr?: number | null;
  influencerProfession?: string;
  minRating?: number | null;

  keyTalkingPoints?: string[];
  draftDueDate?: string | null;
  postingDate?: string | null;
  generatePromo?: boolean;
  instructions?: string;
  doDontList?: Record<string, unknown>;
  /**
   * Resolved file ids on the backend (after uploading via /api/v1/files).
   * Wizard collects raw File objects in `briefDeliverables.materials`; the
   * submit handler uploads them and stores the returned ids here before
   * shipping the campaign.
   */
  materialFileIds?: string[];
  moodboardDetails?: Record<string, unknown>;

  campaignModel?: CampaignModelType;
  totalBudget?: number;
  ratesPerAction?: Record<string, unknown>;
  barterProductDesc?: string;
  barterRetailPrice?: number | null;
  escrowAmount?: number;
  kpiTargetsActions?: Record<string, unknown>;
  contentRights?: boolean;
  invoiceText?: string;
  isTermsAccepted?: boolean;
  paymentAfterPublication?: boolean;
}

export enum RequestStatus {
  Pending = "Pending",
  Accepted = "Accepted",
  Rejected = "Rejected",
  Withdrawn = "Withdrawn",
  Completed = "Completed",
}

export interface CampaignRequestInfluencer {
  influencerId?: string;
  name?: string;
  username?: string;
  avatarUrl?: string;
  platform?: string;
  followerCount?: number;
  engagementRate?: number;
  postPrice?: number;
  tags?: string[];
}

export interface CampaignRequest {
  requestId?: string;
  campaignId?: string;
  influencer?: CampaignRequestInfluencer;
  proposedPrice?: number | null;
  message?: string | null;
  status?: RequestStatus;
  createdAt?: string;
}

export enum InviteStatus {
  Pending = "Pending",
  Accepted = "Accepted",
  Declined = "Declined",
  Withdrawn = "Withdrawn",
  Completed = "Completed",
}

export interface CampaignInvite {
  inviteId?: string;
  campaignId?: string;
  influencer?: CampaignInviteInfluencer;
  status?: InviteStatus;
  createdAt?: string;
}

export interface CampaignInviteInfluencer {
  influencerId?: string;
  name?: string;
  username?: string;
  email?: string;
  avatarUrl?: string;
  platforms?: string[];
  followerCount?: number;
  price?: number;
  engagementRate?: number;
  outreach?: number;
  rating?: number;
  fasScore?: number;
  scoreLabel?: string;
  isRegistered?: boolean;
}

export interface SaveDraftResponse {
  message: string;
  campaignId: string;
}

export interface PublishCampaignResponse {
  message: string;
  campaignId: string;
  warnings?: string[];
}
