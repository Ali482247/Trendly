import { useQuery } from "@tanstack/react-query";
import { financeEndpoints, PaymentDirection } from "@/features/finances/api/endpoints";
import { financesKeys } from "@/features/finances/api/keys";

export function useBalanceQuery() {
  return useQuery({
    queryKey: financesKeys.balance(),
    queryFn: financeEndpoints.getBalance,
  });
}

export function useHistoryQuery(direction: PaymentDirection = PaymentDirection.All) {
  return useQuery({
    queryKey: financesKeys.history(direction),
    queryFn: () => financeEndpoints.getHistory(direction),
  });
}

export function useBillingProfileQuery() {
  return useQuery({
    queryKey: financesKeys.billingProfile(),
    queryFn: financeEndpoints.getBillingProfile,
  });
}

export function useEscrowBreakdownQuery() {
  return useQuery({
    queryKey: financesKeys.escrow(),
    queryFn: financeEndpoints.getEscrowBreakdown,
  });
}
