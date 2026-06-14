import { useQuery } from "@tanstack/react-query";
import { applicationApi, type ApplicationDto } from "@/shared/api/backend";
import { getMyCampaigns } from "@/features/campaign/api/campaign-endpoints";
import type { Influencer } from "@/features/influencer/types";
import { InfluencerSource } from "@/features/influencer/types";

interface BrandCollaborator {
  influencerProfileId: string;
  influencer: Influencer;
  campaigns: { campaignId: string; campaignName: string }[];
}

async function loadAllBrandApplications(): Promise<{
  campaignsById: Map<string, string>;
  applications: ApplicationDto[];
}> {
  const campaigns = await getMyCampaigns();
  const campaignsById = new Map<string, string>(
    campaigns
      .filter((c): c is typeof c & { campaignId: string } => Boolean(c.campaignId))
      .map((c) => [c.campaignId, c.campaignName])
  );

  const pages = await Promise.all(
    Array.from(campaignsById.keys()).map((id) => applicationApi.byCampaign(id, 1, 200))
  );
  const applications = pages.flatMap((p) => p.items);
  return { campaignsById, applications };
}

function applicationToInfluencer(a: ApplicationDto): Influencer {
  const username = a.influencerHandle ?? "";
  const isRegistered = a.influencerSource === "Claimed";
  const platform = a.influencerPlatform ? a.influencerPlatform.toLowerCase() : undefined;
  const trimmedFullName = a.influencerFullName?.trim();
  return {
    id: a.influencerProfileId,
    slug: a.influencerProfileId,
    userId: null,
    influencerId: a.influencerProfileId,
    username,
    name: trimmedFullName || (username ? `@${username}` : "-"),
    email: username ? `@${username}` : "",
    avatarUrl: a.influencerAvatarUrl ?? undefined,
    platforms: platform ? [platform] : [],
    price: 0,
    engagement: a.influencerEngagementRate ?? 0,
    outreach: 0,
    rating: 0,
    fasScore: 0,
    followers: a.influencerFollowerCount ?? 0,
    priceForPost: 0,
    categories: [],
    source: isRegistered ? InfluencerSource.Registered : InfluencerSource.External,
  };
}

export function useBrandCollaboratorsQuery(enabled: boolean) {
  return useQuery<BrandCollaborator[]>({
    queryKey: ["brand-collaborators"],
    enabled,
    queryFn: async () => {
      const { campaignsById, applications } = await loadAllBrandApplications();
      const byProfile = new Map<string, BrandCollaborator>();
      for (const a of applications) {
        if (a.status !== "Accepted" && a.status !== "Completed") continue;
        const existing = byProfile.get(a.influencerProfileId);
        const campaignName = campaignsById.get(a.campaignId) ?? "-";
        if (existing) {
          if (!existing.campaigns.some((c) => c.campaignId === a.campaignId)) {
            existing.campaigns.push({ campaignId: a.campaignId, campaignName });
          }
          continue;
        }
        byProfile.set(a.influencerProfileId, {
          influencerProfileId: a.influencerProfileId,
          influencer: applicationToInfluencer(a),
          campaigns: [{ campaignId: a.campaignId, campaignName }],
        });
      }
      return Array.from(byProfile.values());
    },
  });
}
