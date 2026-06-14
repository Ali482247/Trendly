import { useQuery } from "@tanstack/react-query";
import { influencerKeys } from "@/features/influencer/api/keys";
import {
  searchInfluencers,
  compareInfluencers,
  getInfluencer,
  getRecommendedInfluencers,
  getPopularInfluencers,
  getRecentInfluencers,
  getInfluencerDemographics,
  type InfluencerSearchFilters,
} from "@/features/influencer/api/endpoints";

export function useInfluencerSearchQuery(filters: InfluencerSearchFilters, enabled = true) {
  return useQuery({
    queryKey: influencerKeys.search(filters),
    queryFn: () => searchInfluencers(filters),
    enabled,
  });
}

/** `slug` is User.Id for Registered users or Instagram username for External catalog rows. */
export function useInfluencerDetailQuery(slug: string) {
  return useQuery({
    queryKey: influencerKeys.detail(slug),
    queryFn: () => getInfluencer(slug),
    enabled: Boolean(slug),
  });
}

export function useInfluencerCompareQuery(slugs: string[]) {
  return useQuery({
    queryKey: influencerKeys.compare(slugs),
    queryFn: () => compareInfluencers(slugs),
    enabled: slugs.length > 0,
  });
}

export function useRecommendedInfluencersQuery(limit = 10) {
  return useQuery({
    queryKey: influencerKeys.recommended(limit),
    queryFn: () => getRecommendedInfluencers(limit),
  });
}

export function usePopularInfluencersQuery(limit = 12) {
  return useQuery({
    queryKey: influencerKeys.popular(limit),
    queryFn: () => getPopularInfluencers(limit),
  });
}

export function useRecentInfluencersQuery(limit = 12) {
  return useQuery({
    queryKey: influencerKeys.recent(limit),
    queryFn: () => getRecentInfluencers(limit),
  });
}

export function useInfluencerDemographicsQuery(slug: string) {
  return useQuery({
    queryKey: influencerKeys.demographics(slug),
    queryFn: () => getInfluencerDemographics(slug),
    enabled: Boolean(slug),
  });
}
