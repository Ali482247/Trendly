import type { ReactNode } from "react";
import type { UserDto } from "@/shared/types/current-user";

export type AuthTabId = "signin" | "registration";

export interface AuthCardProps {
  activeTab: AuthTabId;
  children: ReactNode;
  footer?: ReactNode;
}

export type AuthTab = { id: AuthTabId; labelKey: string; fallback: string; to: string };

export interface TokenResponse {
  accessToken: string;
  refreshToken: string;
  accessExpiresAt: string;
  refreshExpiresAt: string;
  user: UserDto;
}

export type { UserDto } from "@/shared/types/current-user";

export enum UserProfileType {
  PhysicalPerson = "PhysicalPerson",
  LegalEntity = "LegalEntity",
  IndividualEntrepreneur = "IndividualEntrepreneur",
}

export interface BrandLoginRequest {
  emailOrPhone: string;
  password: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RegisterBrandRequest {
  accountType: UserProfileType;
  fullName: string;
  /** Required when registering as a brand. Ignored for influencer signups. */
  brandName?: string;
  emailOrPhone: string;
  password: string;
}

export interface VerifyRequest {
  emailOrPhone: string;
  code: string;
}

export interface ResendCodeRequest {
  emailOrPhone: string;
}

export interface RegisterBrandResponse {
  userId: string;
  verificationTarget: string;
  channel: "Email" | "Sms";
}

export type VerifyResponse = TokenResponse;

export interface UpdateProfileRequest {
  firstName?: string | null;
  lastName?: string | null;
  userTag?: string | null;
  region?: string | null;
  profileType?: UserProfileType;
  companyName?: string | null;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface ForgotPasswordRequest {
  emailOrPhone: string;
}

export interface ResetPasswordRequest {
  emailOrPhone: string;
  code: string;
  newPassword: string;
  confirmNewPassword: string;
}
