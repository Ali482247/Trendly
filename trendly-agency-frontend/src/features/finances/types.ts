export interface BalanceResponse {
  currentBalance: number;
  holdBalance: number;
  totalBalance: number;
  pendingBalance: number;
  requestedPayout: number;
  totalPaid: number;
  currency: string;
}

export enum TransactionType {
  TopUp = "TopUp",
  Refund = "Refund",
  CampaignPayment = "CampaignPayment",
  Payout = "Payout",
}

export enum TransactionStatus {
  Pending = "Pending",
  Success = "Success",
  Failed = "Failed",
  Cancelled = "Cancelled",
}

export interface PaymentTransaction {
  id: string;
  transactionNumber: string;
  amount: number;
  type: TransactionType;
  provider: string | null;
  status: TransactionStatus;
  campaignId: string | null;
  comment: string | null;
  createdAt: string;
}

export interface TopUpRequest {
  amount: number;
  /** "Click" | "Payme" | "Uzum" | "Paynet" */
  provider: string;
}

export interface EscrowItem {
  campaignId: string;
  campaignName: string;
  escrowAmount: number;
  status: string;
}

export interface BrandBillingProfile {
  companyName: string;
  inn: string;
  kpp?: string;
  ogrn?: string;
  legalAddress: string;
  bankName: string;
  bik: string;
  correspondentAccount: string;
  settlementAccount: string;
  contactPerson: string;
  position: string;
  email: string;
  phone: string;
  documentUrls?: string[];
  isDataAccurate: boolean;
  termsAccepted: boolean;
}
