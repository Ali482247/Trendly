export const ROUTES = {
  Home: "/",
  SignIn: "/signin",
  Registration: "/registration",
  ForgotPassword: "/forgot-password",
  TooManyRequests: "/too-many-requests",
  SearchInfluencers: "/influencers/search",
  MyInfluencers: "/influencers/my",
  MyInfluencerDetail: "/influencers/my/:id",
  CompareInfluencers: "/influencers/compare",
  InfluencerDetail: "/influencers/:id",
  Dashboard: "/dashboard",
  DiscoverCampaigns: "/discover/campaigns",
  DiscoverCampaignDetail: "/discover/campaigns/:id",
  MyCampaigns: "/my-campaigns",
  MyApplications: "/my-campaigns/applications",
  ActiveApplications: "/my-campaigns/applications/active",
  ActiveCampaignsList: "/my-campaigns/active-companies",
  ContentPage: "/my-campaigns/content",
  CampaignDetail: "/campaigns/:id",
  Finances: "/finances",
  FinancesEditRequisites: "/finances/edit-requisites",
  FinancesRequestWithdrawal: "/finances/request-withdrawal",
  FinancesTopUp: "/finances/top-up",
  Chat: "/chat",
  Disputes: "/disputes",
  CreateDispute: "/disputes/create",
  DisputeDetail: "/disputes/:id",
  Profile: "/profile",
  PrivacyPolicy: "/privacy-policy/:lang",
  AgencySetup: "/setup-agency",
  // Agency
  Brands: "/brands",
  Analytics: "/analytics",
  TeamAccess: "/team-access",
  AgencySettings: "/agency-settings",
} as const;

export function privacyPolicyUrl(lang: string): string {
  return `/privacy-policy/${lang}`;
}

export function disputeDetailUrl(id: string): string {
  return `/disputes/${id}`;
}

export function campaignDetailUrl(id: string): string {
  return `/campaigns/${id}`;
}

export function discoverCampaignDetailUrl(id: string): string {
  return `/discover/campaigns/${id}`;
}

/** `slug` is User.Id for registered Trendly users or the Instagram username for external catalog rows. */
export function influencerDetailUrl(slug: string): string {
  return `/influencers/${encodeURIComponent(slug)}`;
}

export function myInfluencerDetailUrl(profileId: string): string {
  return `/influencers/my/${encodeURIComponent(profileId)}`;
}
