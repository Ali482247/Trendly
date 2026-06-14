/**
 * Where the influencer was found.
 *   - Registered: curated by Trendly (seeded) or a logged-in user with Influencer role.
 *     Shown with the green "on Trendly" badge.
 *   - External:   discovered on-demand from a connected social platform, not yet
 *     curated. Shown with the amber "Not on Trendly yet" badge.
 */
export enum InfluencerSource {
  Registered = "Registered",
  External = "External",
}

export interface Influencer {
  /** Frontend id (mirrors `slug`). Stable for React keys and query caches. */
  id: string;
  /** Stable slug: User.Id if Registered User, else Instagram username. */
  slug: string;
  /** User.Id for registered Trendly Users; null for catalog-only rows. */
  userId?: string | null;
  /** Influencer table row id (if the catalog cache has a row). */
  influencerId?: string | null;
  /** Platform username - always present. */
  username: string;
  name: string;
  email: string;
  avatarUrl?: string;
  platforms: string[];
  price: number;
  engagement: number;
  outreach: number;
  rating: number;
  fasScore: number;
  followers: number;
  priceForPost: number;
  audienceGeo?: { country: string; flag: string; percent: number }[];
  categories?: string[];
  source: InfluencerSource;
}
