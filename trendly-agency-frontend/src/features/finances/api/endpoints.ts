import { apiClient } from "@/shared/api/client";
import type {
  BalanceResponse,
  TopUpRequest,
  BrandBillingProfile,
  PaymentTransaction,
  EscrowItem,
} from "@/features/finances/types";
import { TransactionStatus, TransactionType } from "@/features/finances/types";

export enum PaymentDirection {
  In = "in",
  Out = "out",
  All = "all",
}

export interface WithdrawRequest {
  amount: number;
  destinationAccount?: string;
  comment?: string;
}

export const financeEndpoints = {
  getBalance: () => apiClient<BalanceResponse>("/api/v1/wallet/balance"),

  getHistory: (direction: PaymentDirection = PaymentDirection.All) => {
    const qs =
      direction === PaymentDirection.All ? "" : `?direction=${encodeURIComponent(direction)}`;
    return apiClient<PaymentTransaction[]>(`/api/v1/wallet/transactions${qs}`);
  },

  requestTopUp: (body: TopUpRequest) =>
    apiClient("/api/v1/wallet/topups", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  requestWithdrawal: (body: WithdrawRequest) =>
    apiClient("/api/v1/wallet/withdrawals", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  getBillingProfile: () => apiClient<BrandBillingProfile>("/api/v1/brand/billing"),

  upsertBillingProfile: (body: BrandBillingProfile) =>
    apiClient("/api/v1/brand/billing", {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  /**
   * Per-campaign escrow breakdown derived from pending CampaignPayment
   * transactions. Each pending CampaignPayment is money the brand has
   * committed to a specific campaign but hasn't released - that's what
   * "in escrow" means for the brand. The total is `wallet.holdBalance`.
   *
   * The wallet/transactions endpoint already returns campaignId + amount
   * per row, so we group on the FE rather than ship a dedicated endpoint.
   */
  getEscrowBreakdown: async (): Promise<EscrowItem[]> => {
    const transactions = await apiClient<PaymentTransaction[]>("/api/v1/wallet/transactions");
    const groups = new Map<string, EscrowItem>();
    for (const tx of transactions ?? []) {
      if (tx.type !== TransactionType.CampaignPayment) continue;
      if (tx.status !== TransactionStatus.Pending) continue;
      if (!tx.campaignId) continue;
      const existing = groups.get(tx.campaignId);
      if (existing) {
        existing.escrowAmount += tx.amount;
      } else {
        groups.set(tx.campaignId, {
          campaignId: tx.campaignId,
          campaignName: tx.comment ?? tx.transactionNumber,
          escrowAmount: tx.amount,
          status: tx.status,
        });
      }
    }
    return Array.from(groups.values());
  },
};
