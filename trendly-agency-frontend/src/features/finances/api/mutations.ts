import { useMutation, useQueryClient } from "@tanstack/react-query";
import { financeEndpoints } from "@/features/finances/api/endpoints";
import type { WithdrawRequest } from "@/features/finances/api/endpoints";
import { financesKeys } from "@/features/finances/api/keys";
import type { TopUpRequest, BrandBillingProfile } from "@/features/finances/types";

export function useTopUpMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: TopUpRequest) => financeEndpoints.requestTopUp(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: financesKeys.balance() });
      queryClient.invalidateQueries({ queryKey: [...financesKeys.all, "history"] });
    },
  });
}

export function useWithdrawMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: WithdrawRequest) => financeEndpoints.requestWithdrawal(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: financesKeys.balance() });
      queryClient.invalidateQueries({ queryKey: [...financesKeys.all, "history"] });
    },
  });
}

export function useUpsertBillingProfileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: BrandBillingProfile) => financeEndpoints.upsertBillingProfile(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: financesKeys.billingProfile() });
    },
  });
}
