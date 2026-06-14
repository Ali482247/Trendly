export const campaignKeys = {
  all: ["campaign"] as const,
  myCampaigns: () => [...campaignKeys.all, "my"] as const,
  detail: (id: string) => [...campaignKeys.all, "detail", id] as const,
  requests: (id: string) => [...campaignKeys.all, "requests", id] as const,
  invites: (id: string) => [...campaignKeys.all, "invites", id] as const,
  influencerSearch: (query: string) => [...campaignKeys.all, "influencer-search", query] as const,
  metrics: (id: string) => [...campaignKeys.all, "metrics", id] as const,
  transactions: (id: string) => [...campaignKeys.all, "transactions", id] as const,
  attribution: (id: string) => [...campaignKeys.all, "attribution", id] as const,
  collaborators: (campaignId: string) =>
    [...campaignKeys.all, "collaborators", campaignId] as const,
  iterations: (applicationId: string) =>
    [...campaignKeys.all, "iterations", applicationId] as const,
};
