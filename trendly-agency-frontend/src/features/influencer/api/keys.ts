import type { InfluencerSearchFilters } from "@/features/influencer/api/endpoints";

export const influencerKeys = {
  all: ["influencer"] as const,
  search: (filters: InfluencerSearchFilters) => [...influencerKeys.all, "search", filters] as const,
  detail: (slug: string) => [...influencerKeys.all, "detail", slug] as const,
  compare: (slugs: string[]) => [...influencerKeys.all, "compare", [...slugs].sort()] as const,
  recommended: (limit: number) => [...influencerKeys.all, "recommended", limit] as const,
  popular: (limit: number) => [...influencerKeys.all, "popular", limit] as const,
  recent: (limit: number) => [...influencerKeys.all, "recent", limit] as const,
  demographics: (slug: string) => [...influencerKeys.all, "demographics", slug] as const,
};
