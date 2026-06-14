import { apiClient } from "@/shared/api/client";
import {
  influencerApi,
  type InfluencerSummaryDto,
  type SocialAccountSummaryDto,
} from "@/shared/api/backend";
import { InfluencerSource, type Influencer } from "@/features/influencer/types";

export interface InfluencerSearchFilters {
  searchText?: string;
  countryCity?: string;
  minAge?: number;
  maxAge?: number;
  gender?: "Male" | "Female" | "Any";
  niches?: string[];
  categories?: string[];
  socialNetworks?: string[];
  segment?: string;
  minFollowers?: number;
  maxFollowers?: number;
  minEr?: number;
  maxEr?: number;
  minPrice?: number;
  maxPrice?: number;
  limit?: number;
}

function pickPrimaryAccount(
  accounts: SocialAccountSummaryDto[]
): SocialAccountSummaryDto | undefined {
  return accounts.find((a) => a.isPrimary) ?? accounts[0];
}

export function influencerSlug(inf: Pick<Influencer, "userId" | "username">): string {
  return inf.userId ?? inf.username;
}

export function summaryToInfluencer(s: InfluencerSummaryDto): Influencer {
  const primary = pickPrimaryAccount(s.socialAccounts);
  const username = primary?.handle ?? "";
  const slug = s.userId ?? s.id;
  return {
    id: slug,
    slug,
    userId: s.userId ?? null,
    influencerId: s.id,
    username,
    name: resolveDisplayName(s, primary),
    email: username ? `@${username}` : "",
    avatarUrl: s.profilePictureUrl ?? undefined,
    platforms: s.socialAccounts.map((a) => a.provider.toLowerCase()),
    price: 0,
    engagement: Number(primary?.engagementRate ?? 0),
    outreach: 0,
    rating: 0,
    fasScore: 0,
    followers: Number(primary?.followerCount ?? 0),
    priceForPost: 0,
    categories: s.categoryIds,
    source: s.source === "Claimed" ? InfluencerSource.Registered : InfluencerSource.External,
  };
}

function resolveDisplayName(s: InfluencerSummaryDto, primary?: SocialAccountSummaryDto): string {
  if (s.fullName && s.fullName.trim().length > 0) return s.fullName;
  if (primary?.handle) return `@${primary.handle}`;
  return "-";
}

export async function searchInfluencers(filters: InfluencerSearchFilters): Promise<Influencer[]> {
  const params = new URLSearchParams();
  if (filters.searchText) params.set("search", filters.searchText);
  if (filters.gender && filters.gender !== "Any") params.set("gender", filters.gender);
  if (filters.minFollowers != null) params.set("minFollowers", String(filters.minFollowers));
  if (filters.maxFollowers != null) params.set("maxFollowers", String(filters.maxFollowers));
  if (filters.minAge != null) params.set("minAge", String(filters.minAge));
  if (filters.maxAge != null) params.set("maxAge", String(filters.maxAge));
  if (filters.minEr != null) params.set("minEngagementRate", String(filters.minEr));
  if (filters.maxEr != null) params.set("maxEngagementRate", String(filters.maxEr));
  for (const c of filters.categories ?? []) params.append("categoryIds", c);
  for (const s of filters.socialNetworks ?? []) params.append("socialNetworks", s);
  const pageSize = filters.limit ?? 50;
  params.set("pageSize", String(pageSize));

  const page = await apiClient<{ items: InfluencerSummaryDto[] }>(
    `/api/v1/influencers/discover?${params.toString()}`,
    { skipAuth: true }
  );
  return (page.items ?? []).map(summaryToInfluencer);
}

export interface InfluencerCompareDto {
  slug: string;
  userId?: string | null;
  influencerId?: string | null;
  username: string;
  fullName?: string;
  avatarUrl?: string;
  followers: number;
  /** Decimal fraction (e.g. 0.019807 → 1.98%). Multiply by 100 when displaying. */
  engagementRate: number;
  averageLikes: number | null;
  averageComments: number | null;
  averagePrice: number;
  biography?: string;
  niches: string[];
  source: InfluencerSource;
}

function summaryToCompare(s: InfluencerSummaryDto): InfluencerCompareDto {
  const primary = pickPrimaryAccount(s.socialAccounts);
  return {
    slug: s.userId ?? s.id,
    userId: s.userId ?? null,
    influencerId: s.id,
    username: primary?.handle ?? "",
    fullName: resolveDisplayName(s, primary),
    avatarUrl: s.profilePictureUrl ?? undefined,
    followers: Number(primary?.followerCount ?? 0),
    engagementRate: Number(primary?.engagementRate ?? 0),
    averageLikes: primary?.averageLikes ?? null,
    averageComments: primary?.averageComments ?? null,
    averagePrice: 0,
    biography: s.bio ?? undefined,
    niches: s.categoryIds,
    source: s.source === "Claimed" ? InfluencerSource.Registered : InfluencerSource.External,
  };
}

export async function compareInfluencers(slugs: string[]): Promise<InfluencerCompareDto[]> {
  if (slugs.length === 0) return [];
  const list = await apiClient<InfluencerSummaryDto[]>(
    `/api/v1/influencers/compare?slugs=${encodeURIComponent(slugs.join(","))}`,
    { skipAuth: true }
  );
  return list.map(summaryToCompare);
}

export async function getInfluencer(slug: string): Promise<InfluencerCompareDto | null> {
  if (!slug) return null;
  if (/^[0-9a-f-]{36}$/i.test(slug)) {
    const dto = await influencerApi.get(slug);
    return summaryToCompare(dto);
  }
  const dto = await apiClient<InfluencerSummaryDto>(
    `/api/v1/influencers/by-username/${encodeURIComponent(slug)}`,
    { skipAuth: true }
  );
  return summaryToCompare(dto);
}

export async function getRecommendedInfluencers(limit = 10): Promise<InfluencerCompareDto[]> {
  try {
    const list = await apiClient<InfluencerSummaryDto[]>(
      `/api/v1/influencers/recommended?limit=${limit}`,
      { skipAuth: true }
    );
    return list.map(summaryToCompare);
  } catch {
    return [];
  }
}

export async function getPopularInfluencers(limit = 12): Promise<Influencer[]> {
  try {
    const list = await apiClient<InfluencerSummaryDto[]>(
      `/api/v1/influencers/recommended?limit=${limit}`,
      { skipAuth: true }
    );
    return list.map(summaryToInfluencer);
  } catch {
    return [];
  }
}

export async function getRecentInfluencers(limit = 12): Promise<Influencer[]> {
  try {
    const list = await apiClient<InfluencerSummaryDto[]>(
      `/api/v1/influencers/recent?limit=${limit}`,
      { skipAuth: true }
    );
    return list.map(summaryToInfluencer);
  } catch {
    return [];
  }
}

export interface InfluencerDemographics {
  slug: string;
  username: string;
  ageBuckets: { range: string; percent: number }[];
  genderBuckets: { gender: string; percent: number }[];
  regions: { region: string; percent: number }[];
  languages: { language: string; percent: number }[];
}

interface ApiBucket {
  label: string;
  percent: number;
}

interface ApiDemographics {
  influencerProfileId: string;
  ageBuckets: ApiBucket[];
  genderBuckets: ApiBucket[];
  topCountries: ApiBucket[];
  topCities: ApiBucket[];
  topLanguages: ApiBucket[];
}

export async function getInfluencerDemographics(
  slug: string
): Promise<InfluencerDemographics | null> {
  try {
    const d = await apiClient<ApiDemographics>(
      `/api/v1/influencers/${encodeURIComponent(slug)}/demographics`,
      { skipAuth: true }
    );
    return {
      slug,
      username: "",
      ageBuckets: d.ageBuckets.map((b) => ({ range: b.label, percent: Number(b.percent) })),
      genderBuckets: d.genderBuckets.map((b) => ({ gender: b.label, percent: Number(b.percent) })),
      regions: d.topCountries
        .concat(d.topCities)
        .map((b) => ({ region: b.label, percent: Number(b.percent) })),
      languages: d.topLanguages.map((b) => ({ language: b.label, percent: Number(b.percent) })),
    };
  } catch {
    return null;
  }
}
