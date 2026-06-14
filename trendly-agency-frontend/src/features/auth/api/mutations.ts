import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authEndpoints } from "@/features/auth/api/endpoints";
import { authKeys } from "@/features/auth/api/keys";
import { tokenStore } from "@/shared/api/token-store";
import type {
  BrandLoginRequest,
  RegisterBrandRequest,
  ResendCodeRequest,
  VerifyRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
} from "@/features/auth/types";

export function useBrandLoginMutation() {
  return useMutation({
    mutationFn: (body: BrandLoginRequest) => authEndpoints.brandLogin(body),
  });
}

export function useRefreshTokenMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (refreshToken: string) => authEndpoints.refreshToken({ refreshToken }),
    onSuccess: (data) => {
      tokenStore.setTokens(data.accessToken, data.refreshToken);
      queryClient.setQueryData(authKeys.session(), data);
    },
  });
}

export function useRegisterMutation() {
  return useMutation({
    mutationFn: (body: RegisterBrandRequest) => authEndpoints.register(body),
  });
}

export function useVerifyMutation() {
  return useMutation({
    mutationFn: (body: VerifyRequest) => authEndpoints.verify(body),
  });
}

export function useResendCodeMutation() {
  return useMutation({
    mutationFn: (body: ResendCodeRequest) => authEndpoints.resendCode(body),
  });
}

export function useForgotPasswordMutation() {
  return useMutation({
    mutationFn: (body: ForgotPasswordRequest) => authEndpoints.forgotPassword(body),
  });
}

export function useResetPasswordMutation() {
  return useMutation({
    mutationFn: (body: ResetPasswordRequest) => authEndpoints.resetPassword(body),
  });
}

export function useSignOutMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const refreshToken = tokenStore.getRefreshToken() ?? "";
      await authEndpoints.logout();
      void refreshToken;
    },
    onSettled: () => {
      tokenStore.clearTokens();
      queryClient.clear();
    },
  });
}

export function useUploadProfileImageMutation() {
  // No auto-invalidate of `auth/me` here: the upload alone only stores a file
  // row, it does not link the file onto a brand/influencer profile. The caller
  // is expected to PATCH the profile with the new fileId and then refetch.
  return useMutation({
    mutationFn: (file: File) => authEndpoints.uploadProfileImage(file),
  });
}

export function useChangePasswordMutation() {
  return useMutation({
    mutationFn: (body: ChangePasswordRequest) => authEndpoints.changePassword(body),
  });
}
