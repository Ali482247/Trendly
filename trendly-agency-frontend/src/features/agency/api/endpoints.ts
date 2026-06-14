import { apiClient } from "@/shared/api/client";

const V1 = "/api/v1";

export interface AgencyDto {
  id: string;
  name: string;
  website: string | null;
  description: string | null;
  logoUrl: string | null;
  plan: string;
  memberCount: number;
  brandCount: number;
  legalName: string | null;
  inn: string | null;
  kpp: string | null;
  ogrn: string | null;
  legalAddress: string | null;
  directorName: string | null;
  phone: string | null;
  bankAccount: string | null;
  correspondentAccount: string | null;
  bankName: string | null;
  bik: string | null;
  createdAt: string;
}

export interface AgencyMemberDto {
  id: string;
  userId: string | null;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  role: string;
  rights: string;
  status: "Active" | "Invited";
  invitedByName: string | null;
  canManageFinances: boolean;
  canManageInfluencers: boolean;
  canManageCampaigns: boolean;
  canViewAnalytics: boolean;
  createdAt: string;
}

export interface UserLookupDto {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  companyName: string | null;
  isVerified: boolean;
}

export interface UpdateMemberPermissionsRequest {
  canManageFinances: boolean;
  canManageInfluencers: boolean;
  canManageCampaigns: boolean;
  canViewAnalytics: boolean;
}

export interface UpdateAgencyRequest {
  name?: string;
  website?: string;
  description?: string;
  logoFileId?: string;
  legalName?: string;
  inn?: string;
  kpp?: string;
  ogrn?: string;
  legalAddress?: string;
  directorName?: string;
  phone?: string;
  bankAccount?: string;
  correspondentAccount?: string;
  bankName?: string;
  bik?: string;
}

export interface AgencyStatsDto {
  totalCampaigns: number;
  activeInfluencers: number;
  totalSpent: number;
  contentPublished: number;
}

export interface CreateAgencyRequest {
  name: string;
  description?: string;
  website?: string;
  logoFileId?: string;
  legalName?: string;
  inn?: string;
  kpp?: string;
  ogrn?: string;
  legalAddress?: string;
  directorName?: string;
  phone?: string;
  bankAccount?: string;
  correspondentAccount?: string;
  bankName?: string;
  bik?: string;
}

export async function createAgency(req: CreateAgencyRequest): Promise<void> {
  return apiClient(`${V1}/agency`, {
    method: "POST",
    body: JSON.stringify(req),
  });
}

export const agencyApi = {
  get: () => apiClient<AgencyDto>(`${V1}/agency`),
  update: (req: UpdateAgencyRequest) =>
    apiClient<AgencyDto>(`${V1}/agency`, {
      method: "PATCH",
      body: JSON.stringify(req),
    }),
  listMembers: () => apiClient<AgencyMemberDto[]>(`${V1}/agency/members`),
  removeMember: (memberId: string) =>
    apiClient<void>(`${V1}/agency/members/${memberId}`, { method: "DELETE" }),
  updatePermissions: (memberId: string, req: UpdateMemberPermissionsRequest) =>
    apiClient<void>(`${V1}/agency/members/${memberId}/permissions`, {
      method: "PATCH",
      body: JSON.stringify(req),
    }),
  invite: (email: string, role = "Viewer") =>
    apiClient<void>(`${V1}/agency/invitations`, {
      method: "POST",
      body: JSON.stringify({ email, role }),
    }),
  lookupUser: (email: string) =>
    apiClient<UserLookupDto>(`${V1}/agency/users/lookup?email=${encodeURIComponent(email)}`),
  stats: () => apiClient<AgencyStatsDto>(`${V1}/agency/stats`),
};

export async function fetchAgencyStats(): Promise<AgencyStatsDto> {
  return agencyApi.stats();
}
