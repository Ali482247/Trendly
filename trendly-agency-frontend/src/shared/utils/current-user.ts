import type { CurrentUser, UserDto } from "@/shared/types/current-user";

export function getUserInitials(displayName: string): string {
  const parts = displayName
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 2);

  if (parts.length === 0) return "TU";

  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}

export function normalizeCurrentUser(
  user: UserDto | null | undefined,
  fallbackDisplayName = "Trendly User"
): CurrentUser {
  if (!user) {
    return {
      displayName: fallbackDisplayName,
      secondaryText: null,
      avatarUrl: null,
      role: "Influencer",
      profileType: null,
    };
  }

  const primaryBrand = user.brandMemberships?.[0];

  const displayName =
    user.influencerProfile?.fullName?.trim() ||
    primaryBrand?.brandName?.trim() ||
    user.adminProfile?.fullName?.trim() ||
    fallbackDisplayName;

  const avatarUrl =
    user.influencerProfile?.profilePictureUrl ?? primaryBrand?.profilePictureUrl ?? null;

  const secondaryText = user.email ?? user.phoneNumber ?? null;

  return {
    displayName,
    secondaryText,
    avatarUrl,
    role: user.role,
    profileType: user.role,
  };
}
