import { apiClient } from "@/shared/api/client";
import { tokenStore } from "@/shared/api/token-store";
import type { UserDto } from "@/shared/types/current-user";
import type {
  TokenResponse,
  BrandLoginRequest,
  RefreshTokenRequest,
  RegisterBrandRequest,
  VerifyRequest,
  ResendCodeRequest,
  VerifyResponse,
  RegisterBrandResponse,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  UpdateProfileRequest,
} from "@/features/auth/types";
import { UserProfileType } from "@/features/auth/types";

const AUTH = "/api/v1/auth";
const ME = "/api/v1/users/me";
const FILES = "/api/v1/files";

function isEmail(value: string): boolean {
  return /@/.test(value);
}

function mapSignupPayload(body: RegisterBrandRequest) {
  const isBrand =
    body.accountType === UserProfileType.LegalEntity ||
    body.accountType === UserProfileType.IndividualEntrepreneur;

  const email = isEmail(body.emailOrPhone) ? body.emailOrPhone : undefined;
  const phoneNumber = !email ? body.emailOrPhone : undefined;

  return {
    email,
    phoneNumber,
    password: body.password,
    role: isBrand ? "Agency" : "Influencer",
    fullName: body.fullName,
    // Fall back to fullName only when the form didn't collect a brandName
    // (older flows). Once the registration form has a real brandName field,
    // we always use it.
    brandName: isBrand ? body.brandName?.trim() || body.fullName : undefined,
    accountType: !isBrand
      ? undefined
      : body.accountType === UserProfileType.LegalEntity
        ? "LegalEntity"
        : "Individual",
  };
}

export const authEndpoints = {
  brandLogin: (body: BrandLoginRequest) =>
    apiClient<TokenResponse>(`${AUTH}/login`, {
      method: "POST",
      body: JSON.stringify({ identifier: body.emailOrPhone, password: body.password }),
      skipAuth: true,
    }),

  refreshToken: (body: RefreshTokenRequest) =>
    apiClient<TokenResponse>(`${AUTH}/refresh`, {
      method: "POST",
      body: JSON.stringify(body),
      skipAuth: true,
    }),

  register: (body: RegisterBrandRequest): Promise<RegisterBrandResponse> =>
    apiClient<RegisterBrandResponse>(`${AUTH}/signup`, {
      method: "POST",
      body: JSON.stringify(mapSignupPayload(body)),
      skipAuth: true,
    }),

  verify: (body: VerifyRequest): Promise<VerifyResponse> =>
    apiClient<VerifyResponse>(`${AUTH}/verify`, {
      method: "POST",
      body: JSON.stringify({ target: body.emailOrPhone, code: body.code }),
      skipAuth: true,
    }),

  resendCode: (body: ResendCodeRequest) =>
    apiClient<{ userId: string; verificationTarget: string; channel: string }>(`${AUTH}/resend`, {
      method: "POST",
      body: JSON.stringify({ target: body.emailOrPhone, purpose: "Signup" }),
      skipAuth: true,
    }),

  getCurrentUser: () => apiClient<UserDto>(ME),

  logout: () =>
    apiClient<void>(`${AUTH}/logout`, {
      method: "POST",
      body: JSON.stringify({ refreshToken: tokenStore.getRefreshToken() ?? "" }),
      skipAuth: true,
    }),

  changePassword: (body: ChangePasswordRequest) => {
    void body;
    return Promise.reject(new Error("changePassword is not wired in this slice"));
  },

  forgotPassword: (body: ForgotPasswordRequest) =>
    apiClient<void>(`${AUTH}/forgot-password`, {
      method: "POST",
      body: JSON.stringify({ target: body.emailOrPhone }),
      skipAuth: true,
    }),

  resetPassword: (body: ResetPasswordRequest) =>
    apiClient<void>(`${AUTH}/reset-password`, {
      method: "POST",
      body: JSON.stringify({
        target: body.emailOrPhone,
        code: body.code,
        newPassword: body.newPassword,
      }),
      skipAuth: true,
    }),

  uploadProfileImage: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient<{ id: string; url: string }>(FILES, {
      method: "POST",
      body: formData,
    });
  },

  updateProfile: (body: UpdateProfileRequest) => {
    void body;
    return Promise.reject(new Error("updateProfile is not wired in this slice"));
  },

  getBalanceByEmail: (email: string) => {
    void email;
    return Promise.resolve({ amount: 0 });
  },
};
