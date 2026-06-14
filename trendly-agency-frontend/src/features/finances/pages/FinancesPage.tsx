import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Activity,
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  DollarSign,
  Download,
  Pencil,
  Plus,
  Users,
  Wallet,
} from "lucide-react";
import { Button } from "@/shared/ui/Button";
import { Badge } from "@/shared/ui/Badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/Select";
import { ROUTES } from "@/shared/constants";
import { formatUzsCurrency } from "@/shared/utils";
import { formatDate } from "@/shared/utils/format-date";
import { PageLayout } from "@/shared/components/PageLayout";
import { StatCard } from "@/shared/components/StatCard";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/Table";
import { cn } from "@/shared/utils";

import {
  useBalanceQuery,
  useHistoryQuery,
  useBillingProfileQuery,
} from "@/features/finances/api/queries";
import { PaymentDirection } from "@/features/finances/api/endpoints";
import { TransactionStatus, TransactionType } from "@/features/finances/types";

function TransactionIcon({ kind }: { kind: "up" | "down" | "plus" }) {
  const baseClasses =
    "flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-card";
  if (kind === "down") {
    return (
      <div className={baseClasses}>
        <ArrowDown className="text-success size-4" />
      </div>
    );
  }
  if (kind === "up") {
    return (
      <div className={baseClasses}>
        <ArrowUp className="text-info size-4" />
      </div>
    );
  }
  return (
    <div className={baseClasses}>
      <Plus className="text-primary size-4" />
    </div>
  );
}

export function FinancesPage() {
  const { t } = useTranslation();

  const [direction, setDirection] = useState<PaymentDirection>(PaymentDirection.All);
  const { data: balanceData } = useBalanceQuery();
  const { data: historyData } = useHistoryQuery(direction);
  const { data: billingProfile } = useBillingProfileQuery();

  const transactions = historyData ?? [];
  const incomingTypes = new Set<TransactionType>([TransactionType.TopUp, TransactionType.Refund]);
  const paymentRows = transactions.filter((t) => !incomingTypes.has(t.type)).slice(0, 8);
  const recentTransactionsList = transactions.slice(0, 4);

  const availableBalance = balanceData?.currentBalance ?? 0;
  const pendingBalance = balanceData?.pendingBalance ?? 0;
  const requestedPayout = balanceData?.requestedPayout ?? 0;
  const totalPaid = balanceData?.totalPaid ?? 0;
  const totalBalance =
    balanceData?.totalBalance ?? availableBalance + (balanceData?.holdBalance ?? 0);

  const periodStats = [
    { label: t("finances.totalEarnings"), value: formatUzsCurrency(totalBalance) },
    { label: t("finances.averageRate"), value: "0%" },
    { label: t("finances.activeInfluencers"), value: "0" },
    { label: t("finances.completedCampaigns"), value: "0" },
  ];

  const requisitesEntries = [
    { label: t("finances.requisitesOrgName"), value: billingProfile?.companyName },
    { label: t("finances.requestWithdrawal.bank"), value: billingProfile?.bankName },
    { label: t("finances.fields.inn"), value: billingProfile?.inn },
    { label: t("finances.fields.bik"), value: billingProfile?.bik },
    {
      label: t("finances.requestWithdrawal.checkingAccount"),
      value: billingProfile?.settlementAccount,
    },
    { label: t("finances.fields.corrAccount"), value: billingProfile?.correspondentAccount },
  ];
  const requisitesFilled = requisitesEntries.filter((r) => r.value && r.value.trim()).length;
  const requisitesComplete = requisitesFilled === requisitesEntries.length;

  const iconKindFor = (type: TransactionType): "up" | "down" | "plus" =>
    incomingTypes.has(type) ? "plus" : type === TransactionType.Payout ? "up" : "down";

  return (
    <PageLayout title={t("sidebar.finances")} subtitle={t("finances.subtitle")}>
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title={t("finances.pendingBalance")}
            value={formatUzsCurrency(pendingBalance)}
            description={t("finances.pendingDesc")}
            icon={DollarSign}
          />
          <StatCard
            title={t("finances.availableToWithdraw")}
            value={formatUzsCurrency(availableBalance)}
            description={t("finances.availableDesc")}
            icon={Wallet}
          />
          <StatCard
            title={t("finances.requestedPayout")}
            value={formatUzsCurrency(requestedPayout)}
            description={t("finances.requestedDesc")}
            icon={Users}
          />
          <StatCard
            title={t("finances.totalPaid")}
            value={formatUzsCurrency(totalPaid)}
            description={t("finances.paidDesc")}
            icon={Activity}
          />
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-foreground text-lg font-semibold">
              {t("finances.payoutsToAgency")}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm">
                <Download className="size-4" />
                {t("finances.downloadReport")}
              </Button>
              <Button size="sm" asChild>
                <Link to={ROUTES.FinancesRequestWithdrawal}>
                  {t("finances.requestWithdrawalCta")}
                </Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link to={ROUTES.FinancesTopUp}>
                  <ArrowUpRight className="size-4" />
                  {t("finances.topUp.cta")}
                </Link>
              </Button>
            </div>
          </div>
          <div className="border-border overflow-hidden rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow className="border-border border-b hover:bg-transparent">
                  <TableHead className="text-muted-foreground h-12 text-sm font-medium">
                    {t("finances.fields.influencer")}
                  </TableHead>
                  <TableHead className="text-muted-foreground h-12 text-sm font-medium">
                    {t("finances.fields.campaign")}
                  </TableHead>
                  <TableHead className="text-muted-foreground h-12 text-sm font-medium">
                    {t("finances.fields.base")}
                  </TableHead>
                  <TableHead className="text-muted-foreground h-12 text-sm font-medium">
                    {t("finances.fields.rate")}
                  </TableHead>
                  <TableHead className="text-muted-foreground h-12 text-sm font-medium">
                    {t("finances.fields.amount")}
                  </TableHead>
                  <TableHead className="text-muted-foreground h-12 text-sm font-medium">
                    {t("finances.fields.status")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paymentRows.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={6} className="h-32 text-center">
                      <span className="text-muted-foreground text-sm">
                        {t("finances.noPayouts")}
                      </span>
                    </TableCell>
                  </TableRow>
                ) : (
                  paymentRows.map((row) => {
                    const initial = row.transactionNumber?.charAt(0).toUpperCase() || "T";
                    return (
                      <TableRow
                        key={row.id}
                        className="border-border hover:bg-background/30 border-b last:border-0"
                      >
                        <TableCell className="h-14">
                          <div className="flex items-center gap-2">
                            <div className="bg-primary/10 text-primary flex size-10 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold">
                              {initial}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-foreground text-sm font-medium">
                                {row.transactionNumber}
                              </span>
                              {row.provider && (
                                <span className="text-muted-foreground text-xs">
                                  {row.provider}
                                </span>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="text-foreground text-sm">{row.type}</span>
                            <span className="text-muted-foreground text-xs">
                              {formatDate(row.createdAt)}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-foreground text-sm">-</TableCell>
                        <TableCell className="text-foreground text-sm">-</TableCell>
                        <TableCell className="text-foreground text-sm font-medium">
                          {formatUzsCurrency(row.amount)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              row.status === TransactionStatus.Success ? "success" : "secondary"
                            }
                          >
                            {row.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="border-border flex flex-col overflow-hidden rounded-lg border">
            <div className="border-border border-b px-6 py-4">
              <h3 className="text-foreground text-base font-semibold">
                {t("finances.periodStats")}
              </h3>
            </div>
            <div className="flex flex-col">
              {periodStats.map((stat, idx) => (
                <div
                  key={stat.label}
                  className={cn(
                    "flex items-center justify-between gap-3 px-6 py-3 text-sm",
                    idx > 0 && "border-border border-t border-dashed"
                  )}
                >
                  <span className="text-muted-foreground">{stat.label}</span>
                  <span className="text-foreground font-semibold">{stat.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-border flex flex-col overflow-hidden rounded-lg border">
            <div className="border-border flex items-center justify-between gap-3 border-b px-6 py-4">
              <h3 className="text-foreground text-base font-semibold">
                {t("finances.recentTransactions")}
              </h3>
              <Select value={direction} onValueChange={(v) => setDirection(v as PaymentDirection)}>
                <SelectTrigger className="h-8 w-[120px] text-xs" uiSize="sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("finances.filterAll")}</SelectItem>
                  <SelectItem value="in">{t("finances.filterIn")}</SelectItem>
                  <SelectItem value="out">{t("finances.filterOut")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="border-border border-b hover:bg-transparent">
                  <TableHead className="text-muted-foreground h-12 text-sm font-medium">
                    {t("finances.fields.type")}
                  </TableHead>
                  <TableHead className="text-muted-foreground h-12 text-sm font-medium">
                    {t("common.created")}
                  </TableHead>
                  <TableHead className="text-muted-foreground h-12 text-right text-sm font-medium">
                    {t("finances.fields.amount")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentTransactionsList.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={3} className="h-32 text-center">
                      <span className="text-muted-foreground text-sm">
                        {t("finances.noTransactions")}
                      </span>
                    </TableCell>
                  </TableRow>
                ) : (
                  recentTransactionsList.map((tx) => (
                    <TableRow
                      key={tx.id}
                      className="border-border hover:bg-background/30 border-b last:border-0"
                    >
                      <TableCell className="h-14">
                        <div className="flex items-center gap-2">
                          <TransactionIcon kind={iconKindFor(tx.type)} />
                          <span className="text-foreground text-sm font-medium">
                            {tx.transactionNumber || tx.type}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {formatDate(tx.createdAt)}
                      </TableCell>
                      <TableCell className="text-foreground text-right text-sm font-medium">
                        {formatUzsCurrency(tx.amount)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="border-border flex flex-col gap-5 rounded-lg border p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <h3 className="text-foreground text-lg font-semibold">
                {t("finances.requisitesTitle")}
              </h3>
              <Badge variant={requisitesComplete ? "success" : "secondary"}>
                {requisitesComplete
                  ? t("finances.requisitesComplete")
                  : t("finances.requisitesIncomplete", {
                      filled: requisitesFilled,
                      total: requisitesEntries.length,
                    })}
              </Badge>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to={ROUTES.FinancesEditRequisites}>
                <Pencil className="size-4" />
                {t("finances.edit")}
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-x-12 gap-y-3 sm:grid-cols-2">
            {requisitesEntries.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-4 text-sm">
                <span className="text-muted-foreground">{item.label}:</span>
                <span
                  className={cn(
                    "text-right font-semibold",
                    item.value ? "text-foreground" : "text-muted-foreground italic"
                  )}
                >
                  {item.value || t("finances.requisitesMissing")}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
