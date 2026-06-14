import { useTranslation } from "react-i18next";
import { Wallet, Receipt, Percent, Users, Loader2 } from "lucide-react";
import { Card } from "@/shared/ui/Card";
import { Button } from "@/shared/ui/Button";
import { StatCard } from "@/shared/components/StatCard";
import { Avatar, AvatarFallback } from "@/shared/ui/Avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/Table";
import { formatUzsCurrency } from "@/shared/utils";
import { formatDate } from "@/shared/utils/format-date";
import { getInitials } from "@/shared/utils/get-initials";
import { useCampaignTransactionsQuery } from "@/features/campaign/api/campaign-queries";
import type { Campaign } from "@/features/campaign/types";
import { TransactionStatus, TransactionType } from "@/features/finances/types";

function statusBadgeClass(status: string) {
  switch (status) {
    case TransactionStatus.Success:
      return "bg-emerald-50 text-emerald-700";
    case TransactionStatus.Pending:
      return "bg-amber-50 text-amber-700";
    case TransactionStatus.Failed:
    case TransactionStatus.Cancelled:
      return "bg-red-50 text-red-700";
    default:
      return "bg-gray-50 text-gray-500";
  }
}

interface FinanceCampaignsTabProps {
  campaignId: string;
  campaign?: Campaign;
}

const SAVED_PAYMENT_METHODS: { id: string; name: string; details: string }[] = [];

export function FinanceCampaignsTab({ campaignId, campaign }: FinanceCampaignsTabProps) {
  const { t } = useTranslation();
  const { data: transactions = [], isLoading } = useCampaignTransactionsQuery(campaignId);

  const totalBudget = campaign?.totalBudget ?? 0;
  const totalSpent = transactions
    .filter((tx) => tx.type === TransactionType.CampaignPayment)
    .reduce((acc, tx) => acc + Number(tx.amount), 0);
  const commission = Math.round(totalSpent * 0.1);
  const leftover = Math.max(0, totalBudget - totalSpent);

  return (
    <div className="flex flex-col gap-6 px-8 py-4">
      {leftover === 0 && totalBudget > 0 && (
        <div className="border-border flex items-center gap-3 rounded-lg border bg-white p-4">
          <Users className="text-muted-foreground size-5 shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="text-foreground text-sm font-medium">
              {t("campaign.finance.alertTitle")}
            </p>
            <p className="text-muted-foreground text-sm">{t("campaign.finance.alertDesc")}</p>
          </div>
          <Button
            size="sm"
            className="bg-primary hover:bg-primary/90 shrink-0 rounded-md text-white"
          >
            {t("campaign.finance.topUp")}
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title={t("campaign.finance.leftover")}
          value={formatUzsCurrency(leftover)}
          description={t("campaign.finance.leftoverDesc")}
          icon={Wallet}
        />
        <StatCard
          title={t("campaign.finance.spending")}
          value={formatUzsCurrency(totalSpent)}
          description={t("campaign.finance.spendingDesc")}
          icon={Receipt}
        />
        <StatCard
          title={t("campaign.finance.commission")}
          value={formatUzsCurrency(commission)}
          description={t("campaign.finance.commissionDesc")}
          icon={Percent}
        />
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="text-foreground text-base font-semibold">
          {t("campaign.finance.transactions")}
        </h3>

        <div className="border-border overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow className="border-border border-b hover:bg-transparent">
                <TableHead className="text-muted-foreground h-12 text-sm font-medium">
                  {t("campaign.finance.colInfluencer")}
                </TableHead>
                <TableHead className="text-muted-foreground h-12 text-sm font-medium">
                  {t("campaign.finance.colEvent")}
                </TableHead>
                <TableHead className="text-muted-foreground h-12 text-sm font-medium">
                  {t("campaign.finance.colDate")}
                </TableHead>
                <TableHead className="text-muted-foreground h-12 text-right text-sm font-medium">
                  {t("campaign.finance.colValue")}
                </TableHead>
                <TableHead className="text-muted-foreground h-12 text-sm font-medium">
                  {t("campaign.finance.colStatus")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={5} className="h-32 text-center">
                    <Loader2 className="text-primary mx-auto size-5 animate-spin" />
                  </TableCell>
                </TableRow>
              ) : transactions.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell colSpan={5} className="h-32 text-center">
                    <span className="text-muted-foreground text-sm">
                      {t("campaign.finance.noTransactions")}
                    </span>
                  </TableCell>
                </TableRow>
              ) : (
                transactions.map((tx) => {
                  const counterparty = tx.counterpartyName ?? "-";
                  return (
                    <TableRow
                      key={tx.id}
                      className="border-border hover:bg-background/30 border-b last:border-0"
                    >
                      <TableCell className="h-14">
                        <div className="flex items-center gap-2">
                          <Avatar className="size-10 rounded-full">
                            <AvatarFallback className="bg-primary/10 text-primary text-[12px] font-semibold">
                              {getInitials(counterparty)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-foreground text-sm font-medium">
                            {counterparty}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-foreground text-sm">{tx.type}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {formatDate(tx.createdAt)}
                      </TableCell>
                      <TableCell className="text-foreground text-right text-sm font-medium">
                        {formatUzsCurrency(Number(tx.amount))}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadgeClass(tx.status)}`}
                        >
                          {tx.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border-border flex flex-col gap-4 rounded-lg border p-5 shadow-none">
          <h3 className="text-foreground text-base font-semibold">
            {t("campaign.finance.summary")}
          </h3>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{t("campaign.finance.totalBudget")}</span>
              <span className="text-foreground font-medium">{formatUzsCurrency(totalBudget)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{t("campaign.finance.totalSpent")}</span>
              <span className="text-foreground font-medium">{formatUzsCurrency(totalSpent)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {t("campaign.finance.platformCommission")}
              </span>
              <span className="text-foreground font-medium">{formatUzsCurrency(commission)}</span>
            </div>
            <div className="border-border border-t pt-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-foreground font-semibold">
                  {t("campaign.finance.remaining")}
                </span>
                <span className="text-foreground text-base font-bold">
                  {formatUzsCurrency(leftover)}
                </span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="border-border flex flex-col gap-4 rounded-lg border p-5 shadow-none">
          <h3 className="text-foreground text-base font-semibold">
            {t("campaign.finance.paymentMethods")}
          </h3>
          {SAVED_PAYMENT_METHODS.length === 0 ? (
            <p className="text-muted-foreground py-4 text-center text-sm">
              {t("campaign.finance.noPaymentMethods")}
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {SAVED_PAYMENT_METHODS.map((method) => (
                <div
                  key={method.id}
                  className="border-border flex items-center justify-between rounded-lg border px-4 py-3"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-foreground text-sm font-medium">{method.name}</span>
                    <span className="text-muted-foreground text-xs">{method.details}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
