export type UserRole = "Admin" | "Brand" | "Influencer" | "Agency";
export type UserStatus = "Active" | "PendingVerification" | "Inactive";
export type Locale = "Uz" | "Ru" | "En";
export type BrandMemberRole = "Owner" | "Member";
export type BrandAccountType = "LegalEntity" | "Individual";
export type InfluencerSource = "Discovered" | "Claimed";

export interface InfluencerProfileDto {
  id: string;
  fullName: string;
  profilePictureUrl: string | null;
  source: InfluencerSource;
}

export interface AdminProfileDto {
  id: string;
  fullName: string;
}

export interface BrandMembershipDto {
  brandProfileId: string;
  brandName: string;
  accountType: BrandAccountType;
  role: BrandMemberRole;
  profilePictureUrl: string | null;
}

export interface UserDto {
  id: string;
  email: string | null;
  phoneNumber: string | null;
  role: UserRole;
  status: UserStatus;
  locale: Locale;
  influencerProfile: InfluencerProfileDto | null;
  adminProfile: AdminProfileDto | null;
  brandMemberships: BrandMembershipDto[];
}

/** @deprecated Use UserDto. Kept as alias to limit churn during migration. */
export type CurrentUserApiResponse = UserDto;

export interface CurrentUser {
  displayName: string;
  secondaryText: string | null;
  avatarUrl: string | null;
  role: UserRole;
  /** Back-compat - previously "profileType"; maps loosely to role + brand membership. */
  profileType?: string | null;
}
