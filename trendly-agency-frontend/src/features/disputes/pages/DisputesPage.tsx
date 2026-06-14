import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  DollarSign,
  Users,
  CreditCard,
  Activity,
  Eye,
  MessageCircle,
  MoreVertical,
} from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/shared/ui/Button";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { Skeleton } from "@/shared/ui/Skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/Select";
import { ROUTES, disputeDetailUrl } from "@/shared/constants";
import { PageLayout } from "@/shared/components/PageLayout";
import { EmptyState } from "@/shared/components/EmptyState";
import { StatCard } from "@/shared/components/StatCard";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/Table";
import { SortIcon } from "@/shared/components/SortIcon";
import { useSortState } from "@/shared/hooks/useSortState";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { useMyDisputesEnrichedQuery } from "@/features/disputes/api/queries";
import { getInitials } from "@/shared/utils/get-initials";
import { cn } from "@/shared/utils";
import type { ApplicationDto, DisputeDto, DisputeStatus } from "@/shared/api/backend";

type SortField = "id" | "campaign" | "influencer" | "created" | "status" | "priority";

const STATUSES: DisputeStatus[] = [
  "Open",
  "UnderReview",
  "ResolvedForInitiator",
  "ResolvedForRespondent",
  "Cancelled",
];

function isInProgress(s: DisputeStatus): boolean {
  return s === "Open" || s === "UnderReview";
}

function isResolved(s: DisputeStatus): boolean {
  return s === "ResolvedForInitiator" || s === "ResolvedForRespondent";
}

function statusBadgeClass(status: DisputeStatus): string {
  switch (status) {
    case "Open":
    case "UnderReview":
      return "bg-amber-50 text-amber-700 border border-amber-200";
    case "ResolvedForInitiator":
    case "ResolvedForRespondent":
      return "bg-emerald-50 text-emerald-700 border border-emerald-200";
    case "Cancelled":
      return "bg-red-50 text-red-700 border border-red-200";
    default:
      return "bg-gray-50 text-gray-500 border border-gray-200";
  }
}

function derivePriority(d: DisputeDto): string {
  if (d.reason === "PaymentIssue" || d.reason === "NonDelivery") return "Высокий";
  if (d.status === "Cancelled") return "Низкий";
  return "Средний";
}

function priorityClass(p: string): string {
  if (p === "Высокий") return "text-red-600 font-semibold";
  if (p === "Средний") return "text-amber-600 font-semibold";
  return "text-muted-foreground";
}

function disputeNumber(id: string): string {
  return `DPST-${id.slice(0, 3).toUpperCase()}`;
}

interface EnrichedRow {
  dispute: DisputeDto;
  application: ApplicationDto | null;
}

export function DisputesPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const { sortField, sortDir, toggleSort, getSortDir } = useSortState<SortField>("created");

  const debouncedSearch = useDebouncedValue(search, 400);
  const { data: rows = [], isLoading } = useMyDisputesEnrichedQuery();

  const stats = useMemo(() => {
    const list = rows.map((r) => r.dispute);
    return {
      overall: list.length,
      inProgress: list.filter((d) => isInProgress(d.status)).length,
      solved: list.filter((d) => isResolved(d.status)).length,
      cancelled: list.filter((d) => d.status === "Cancelled").length,
    };
  }, [rows]);

  const filtered = useMemo<EnrichedRow[]>(() => {
    let list = rows;
    if (statusFilter !== "all") {
      list = list.filter((r) => r.dispute.status === statusFilter);
    }
    const needle = debouncedSearch.trim().toLowerCase();
    if (needle.length >= 2) {
      list = list.filter(({ dispute, application }) => {
        return (
          dispute.reason.toLowerCase().includes(needle) ||
          (dispute.details ?? "").toLowerCase().includes(needle) ||
          (application?.campaignName ?? "").toLowerCase().includes(needle) ||
          (application?.influencerFullName ?? "").toLowerCase().includes(needle) ||
          (application?.influencerHandle ?? "").toLowerCase().includes(needle)
        );
      });
    }
    const sorted = [...list].sort((a, b) => {
      const get = (r: EnrichedRow): string => {
        if (sortField === "id") return r.dispute.id;
        if (sortField === "status") return r.dispute.status;
        if (sortField === "campaign") return r.application?.campaignName ?? "";
        if (sortField === "influencer") return r.application?.influencerFullName ?? "";
        if (sortField === "priority") return derivePriority(r.dispute);
        return r.dispute.createdAt;
      };
      const va = get(a);
      const vb = get(b);
      return va < vb ? (sortDir === "asc" ? -1 : 1) : va > vb ? (sortDir === "asc" ? 1 : -1) : 0;
    });
    return sorted;
  }, [rows, statusFilter, debouncedSearch, sortField, sortDir]);

  function th(label: string, field: SortField) {
    return (
      <TableHead
        className="text-muted-foreground hover:text-foreground h-12 cursor-pointer text-sm font-medium select-none"
        onClick={() => toggleSort(field)}
      >
        <span className="inline-flex items-center gap-1">
          {label}
          <SortIcon dir={getSortDir(field)} />
        </span>
      </TableHead>
    );
  }

  const statsCards = [
    { title: t("disputes.stats.overall"), value: stats.overall, icon: DollarSign },
    { title: t("disputes.stats.inProgress"), value: stats.inProgress, icon: Users },
    { title: t("disputes.stats.solved"), value: stats.solved, icon: CreditCard },
    { title: t("disputes.stats.rejected"), value: stats.cancelled, icon: Activity },
  ];

  return (
    <PageLayout title={t("sidebar.disputes")}>
      <div className="flex flex-col gap-6">
        {/* Filter toolbar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("disputes.searchPlaceholder")}
              className="border-input text-foreground placeholder:text-muted-foreground w-full rounded-lg border bg-white px-3 py-2 pl-9 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <svg
              className="text-muted-foreground absolute top-2.5 left-3 size-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </div>

          <Select defaultValue="all">
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder={t("disputes.selectCategory")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("disputes.allCategories")}</SelectItem>
              <SelectItem value="payment">{t("disputes.reasons.paymentIssue")}</SelectItem>
              <SelectItem value="quality">{t("disputes.reasons.qualityIssue")}</SelectItem>
              <SelectItem value="delivery">{t("disputes.reasons.lateDelivery")}</SelectItem>
              <SelectItem value="other">{t("disputes.reasons.other")}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("disputes.allStatuses")}</SelectItem>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {t(`disputes.status.${s}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="ml-auto">
            <Button asChild className="h-10 bg-[#009CDE] hover:bg-[#0089c4]">
              <Link to={ROUTES.CreateDispute}>{t("disputes.new")}</Link>
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-foreground text-base font-semibold">{t("sidebar.disputes")}</h2>
            <Button variant="outline" size="sm">
              {t("disputes.export")}
            </Button>
          </div>
          <div className="border-border overflow-hidden rounded-lg border bg-white">
            <Table>
              <TableHeader>
                <TableRow className="border-border border-b hover:bg-transparent">
                  {th("ID", "id")}
                  {th(t("disputes.detail.campaign"), "campaign")}
                  {th(t("disputes.detail.counterpartyInfluencer"), "influencer")}
                  {th(t("disputes.createdDate"), "created")}
                  {th(t("common.status"), "status")}
                  {th(t("disputes.detail.priority"), "priority")}
                  <TableHead className="text-muted-foreground h-12 text-sm font-medium">
                    {t("disputes.actions")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i} className="border-border border-b last:border-0">
                      {Array.from({ length: 7 }).map((__, j) => (
                        <TableCell key={j} className="h-14">
                          <Skeleton className="h-4 w-24" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : filtered.length === 0 ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={7} className="p-0">
                      <EmptyState
                        title={t("disputes.emptyTitle")}
                        description={t("disputes.emptyDescription")}
                        size="section"
                      />
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map(({ dispute: d, application: a }) => {
                    const influencerHandle = a?.influencerHandle
                      ? `@${a.influencerHandle}`
                      : null;
                    const influencerName = a?.influencerFullName ?? a?.influencerHandle ?? "—";
                    const avatarSrc = a?.influencerAvatarUrl ?? undefined;
                    const priority = derivePriority(d);
                    return (
                      <TableRow
                        key={d.id}
                        className="border-border hover:bg-muted/30 border-b last:border-0"
                      >
                        <TableCell className="text-foreground h-14 text-sm font-medium">
                          {disputeNumber(d.id)}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-foreground text-sm font-medium">
                              {a?.campaignName ?? "—"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar className="size-8 shrink-0">
                              <AvatarImage src={avatarSrc} alt={influencerName} />
                              <AvatarFallback className="bg-primary/10 text-primary text-[10px] font-semibold">
                                {getInitials(influencerName)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col gap-0.5">
                              <span className="text-foreground text-sm font-medium">
                                {influencerHandle ?? influencerName}
                              </span>
                              {influencerHandle && (
                                <span className="text-muted-foreground text-xs">
                                  {influencerName}
                                </span>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-foreground text-sm">
                              {format(new Date(d.createdAt), "d MMMM yyyy")}
                            </span>
                            <span className="text-muted-foreground text-xs">
                              {format(new Date(d.createdAt), "HH:mm")}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                              statusBadgeClass(d.status)
                            )}
                          >
                            {t(`disputes.status.${d.status}`)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className={cn("text-sm", priorityClass(priority))}>
                            {priority}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8"
                              asChild
                            >
                              <Link to={disputeDetailUrl(d.id)}>
                                <Eye className="size-4 text-muted-foreground" />
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8"
                              asChild
                            >
                              <Link to={disputeDetailUrl(d.id)}>
                                <MessageCircle className="size-4 text-muted-foreground" />
                              </Link>
                            </Button>
                            <Button variant="ghost" size="icon" className="size-8">
                              <MoreVertical className="size-4 text-muted-foreground" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statsCards.map((card) => (
            <StatCard key={card.title} title={card.title} value={card.value} icon={card.icon} />
          ))}
        </div>

        {/* Last activity */}
        <div className="flex flex-col gap-3">
          <h2 className="text-foreground text-base font-semibold">
            {t("disputes.lastActivity")}
          </h2>
          <div className="border-border flex flex-col gap-0 overflow-hidden rounded-lg border bg-white">
            <div className="flex items-center gap-3 px-4 py-4">
              <Avatar className="size-10 shrink-0">
                <AvatarFallback className="bg-gray-200 text-gray-600 text-sm font-semibold">
                  S
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col gap-0.5">
                <span className="text-foreground text-sm font-semibold">
                  {t("disputes.systemReady")}
                </span>
                <span className="text-muted-foreground text-xs">18.11.2025</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
