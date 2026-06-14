import { PaymentDirection } from "@/features/finances/api/endpoints";

export const financesKeys = {
  all: ["finances"] as const,
  balance: () => [...financesKeys.all, "balance"] as const,
  history: (direction: PaymentDirection = PaymentDirection.All) =>
    [...financesKeys.all, "history", direction] as const,
  billingProfile: () => [...financesKeys.all, "billingProfile"] as const,
  escrow: () => [...financesKeys.all, "escrow"] as const,
};
