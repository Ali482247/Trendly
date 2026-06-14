import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  DollarSign,
  Users,
  CalendarDays,
  Activity,
  UserCheck,
  Loader2,
  Instagram,
  Linkedin,
} from "lucide-react";
import { Button } from "@/shared/ui/Button";
import { Badge } from "@/shared/ui/Badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/Table";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/Card";
import { SortIcon } from "@/shared/components/SortIcon";
import { useSortState } from "@/shared/hooks/useSortState";
import { CampaignStatus, RequestStatus } from "@/features/campaign/types";
import type { Campaign, CampaignRequest } from "@/features/campaign/types";
import {
  useCampaignRequestsQuery,
  useCampaignMetricsQuery,
} from "@/features/campaign/api/campaign-queries";
import {
  formatDate,
  daysLeft,
  humanizeModel,
  formatFollowers,
} from "@/features/campaign/utils/formatters";
import { formatUzsCurrency } from "@/shared/utils";

interface MultiRowStatCardProps {
  icon: React.ReactNode;
  title: string;
  rows: { label: string; value: string }[];
}

function MultiRowStatCard({ icon, title, rows }: MultiRowStatCardProps) {
  return (
    <Card className="border-border flex-1 rounded-lg border bg-white shadow-none">
      <CardHeader className="flex flex-row items-center justify-between p-5 pb-3">
        <CardTitle className="text-muted-foreground text-sm font-medium">{title}</CardTitle>
        <span className="text-muted-foreground">{icon}</span>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 px-5 pb-5">
        {rows.map((row, i) => (
          <div key={row.label} className="flex flex-col gap-1">
            <div
              className={`text-foreground font-semibold ${
                i === 0
                  ? "text-[24px] leading-[100%] tracking-[-0.6px]"
                  : "text-[16px] leading-[100%]"
              }`}
            >
              {row.value}
            </div>
            <div className="text-muted-foreground text-[12px] leading-[16px]">{row.label}</div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

interface InfluencerTableProps {
  requests: CampaignRequest[];
  contentLabel?: string;
  conversionLabel?: string;
}

type SortField = "name" | "platform" | "followers" | "status";

function InfluencersTable({
  requests,
  contentLabel = "-",
  conversionLabel = "-",
}: InfluencerTableProps) {
  const { t } = useTranslation();
  const { sortField, sortDir, toggleSort, getSortDir } = useSortState<SortField>("name");

  const sorted = [...requests].sort((a, b) => {
    let va: string | number = "";
    let vb: string | number = "";
    if (sortField === "name") {
      va = a.influencer?.name ?? a.influencer?.username ?? "";
      vb = b.influencer?.name ?? b.influencer?.username ?? "";
    } else if (sortField === "platform") {
      va = a.influencer?.platform ?? "";
      vb = b.influencer?.platform ?? "";
    } else if (sortField === "followers") {
      va = a.influencer?.followerCount ?? 0;
      vb = b.influencer?.followerCount ?? 0;
    } else if (sortField === "status") {
      va = a.status ?? "";
      vb = b.status ?? "";
    }
    if (va < vb) return sortDir === "asc" ? -1 : 1;
    if (va > vb) return sortDir === "asc" ? 1 : -1;
    return 0;
  });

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

  return (
    <div className="border-border overflow-hidden rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow className="border-border border-b hover:bg-transparent">
            {th(t("campaign.overview.columns.influencer"), "name")}
            {th(t("campaign.overview.columns.platform"), "platform")}
            {th(t("campaign.overview.columns.followers"), "followers")}
            {th(t("campaign.overview.columns.status"), "status")}
            <TableHead className="text-muted-foreground h-12 text-sm font-medium">
              {t("campaign.overview.columns.content")}
            </TableHead>
            <TableHead className="text-muted-foreground h-12 text-sm font-medium">
              {t("campaign.overview.columns.conversion")}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={6} className="h-32 text-center">
                <span className="text-muted-foreground text-sm">
                  {t("campaign.overview.noInfluencerRequests")}
                </span>
              </TableCell>
            </TableRow>
          ) : (
            sorted.map((req) => {
              const inf = req.influencer;
              const displayName =
                inf?.name ?? (inf?.username ? `@${inf.username}` : "Unknown influencer");
              const initials = displayName
                .split(" ")
                .map((w) => w[0])
                .slice(0, 2)
                .join("")
                .toUpperCase();

              const statusLabel = req.status ?? "To do";

              return (
                <TableRow
                  key={req.requestId ?? req.campaignId}
                  className="border-border hover:bg-background/30 border-b last:border-0"
                >
                  <TableCell className="h-14">
                    <div className="flex items-center gap-2">
                      <Avatar className="size-10 rounded-full">
                        <AvatarImage src={inf?.avatarUrl} alt={displayName} />
                        <AvatarFallback className="bg-primary/10 text-primary text-[12px] font-semibold">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-foreground text-sm font-medium">{displayName}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-foreground text-sm">{inf?.platform ?? "-"}</TableCell>
                  <TableCell className="text-foreground text-sm">
                    {formatFollowers(inf?.followerCount)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className="bg-background text-secondary-foreground hover:bg-background rounded-md border-none px-2 py-1 text-sm font-medium shadow-none"
                    >
                      {statusLabel}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-foreground text-sm">{contentLabel}</TableCell>
                  <TableCell className="text-foreground text-sm">{conversionLabel}</TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}

interface OverviewTabProps {
  campaign: Campaign;
}

export function OverviewTab({ campaign }: OverviewTabProps) {
  const { t } = useTranslation();
  const [bannerVisible, setBannerVisible] = useState(true);

  const campaignId = campaign.campaignId ?? "";
  const { data: requests = [], isLoading: requestsLoading } = useCampaignRequestsQuery(campaignId);
  const { data: metrics } = useCampaignMetricsQuery(campaignId);

  const kpi = (campaign.kpiTargetsActions ?? {}) as Record<string, unknown>;

  const kpiRows = [
    {
      label: t("campaign.overview.reach"),
      value:
        metrics?.impressions && metrics.impressions > 0
          ? String(metrics.impressions)
          : kpi["reach"] != null
            ? String(kpi["reach"])
            : "N/A",
    },
    {
      label: t("campaign.overview.conversion"),
      value:
        metrics?.conversion != null && metrics.conversion > 0
          ? String(metrics.conversion)
          : kpi["conversion"] != null
            ? String(kpi["conversion"])
            : "N/A",
    },
    {
      label: t("campaign.overview.cr"),
      value:
        metrics?.ctr != null && metrics.ctr > 0
          ? `${metrics.ctr.toFixed(2)}%`
          : kpi["cr"] != null
            ? `${String(kpi["cr"])}%`
            : "N/A",
    },
  ];

  const budgetRows = [
    {
      label: t("campaign.overview.totalBudget"),
      value: campaign.totalBudget != null ? formatUzsCurrency(campaign.totalBudget) : "N/A",
    },
    {
      label: t("campaign.overview.spent"),
      value: campaign.escrowAmount != null ? formatUzsCurrency(campaign.escrowAmount) : "N/A",
    },
    {
      label: t("campaign.overview.paymentModel"),
      value: humanizeModel(campaign.campaignModel),
    },
  ];

  const finishDate = campaign.draftDueDate ?? null;
  const deadlineRows = [
    {
      label: t("campaign.overview.startingDate"),
      value: formatDate(campaign.postingDate),
    },
    { label: t("campaign.overview.finishDate"), value: formatDate(finishDate) },
    { label: t("campaign.overview.left"), value: daysLeft(finishDate) },
  ];

  const acceptedCount = requests.filter((r) => r.status === RequestStatus.Accepted).length;
  const totalInfluencers = metrics?.totalInfluencers ?? acceptedCount;
  const statusRows = [
    {
      label: t("campaign.overview.influencersLabel"),
      value:
        metrics && metrics.totalRequests > 0
          ? `${metrics.acceptedRequests}/${metrics.totalRequests}`
          : requests.length > 0
            ? `${acceptedCount}/${requests.length}`
            : "N/A",
    },
    {
      label: t("campaign.overview.openedPosition"),
      value: totalInfluencers > 0 ? String(totalInfluencers) : "N/A",
    },
    {
      label: t("campaign.overview.invitesLabel"),
      value:
        metrics && metrics.totalInvites > 0
          ? `${metrics.acceptedInvites}/${metrics.totalInvites}`
          : "N/A",
    },
  ];

  const platforms: string[] = Array.isArray(campaign.platforms)
    ? (campaign.platforms as string[])
    : [];

  const contentTypes: string[] = Array.isArray(campaign.contentTypes)
    ? (campaign.contentTypes as string[])
    : [];

  const allTags = [...platforms, ...contentTypes];

  return (
    <div className="flex flex-col gap-6 px-8 py-4">
      {bannerVisible && (
        <div className="border-border flex items-center justify-between rounded-lg border bg-white p-4">
          <div className="flex items-center gap-3">
            <div className="text-primary flex size-10 shrink-0 items-center justify-center">
              <UserCheck className="size-5" />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-foreground text-sm font-medium">
                {t("campaign.overview.activeMessages")}
              </span>
              <span className="text-muted-foreground text-sm">
                {t("campaign.overview.influencersCanBid")}
              </span>
            </div>
          </div>
          <Button
            className="bg-primary hover:bg-primary/90 h-9 rounded-md px-4 text-sm font-medium text-white"
            size="sm"
            onClick={() => setBannerVisible(false)}
          >
            {t("common.close")}
          </Button>
        </div>
      )}

      <Card className="border-border gap-3 rounded-lg border bg-white p-5 shadow-none">
        <CardHeader className="p-0!">
          <CardTitle className="text-foreground text-base font-semibold">
            {t("campaign.overview.description")}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 p-0!">
          <p className="text-muted-foreground text-sm leading-relaxed">
            {campaign.brandDescription || t("campaign.overview.noDescription")}
          </p>
          {allTags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {allTags.map((tag) => (
                <div
                  key={tag}
                  className="border-border text-foreground rounded-md border px-3 py-1 text-sm font-medium"
                >
                  {tag}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MultiRowStatCard
          icon={<DollarSign className="size-4" />}
          title={t("campaign.overview.kpi")}
          rows={kpiRows}
        />
        <MultiRowStatCard
          icon={<Users className="size-4" />}
          title={t("campaign.overview.budgetAndModel")}
          rows={budgetRows}
        />
        <MultiRowStatCard
          icon={<CalendarDays className="size-4" />}
          title={t("campaign.overview.deadlines")}
          rows={deadlineRows}
        />
        <MultiRowStatCard
          icon={<Activity className="size-4" />}
          title={t("campaign.overview.status")}
          rows={statusRows}
        />
      </div>

      {campaign.status !== CampaignStatus.Draft && (
        <>
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-foreground text-[16px] font-semibold">
                {t("campaign.overview.influencers")}
              </h3>
              <Badge
                variant="secondary"
                className="bg-background text-foreground rounded-full font-medium"
              >
                {requests.length}
              </Badge>
            </div>

            {requestsLoading ? (
              <div className="border-border bg-background/5 flex h-32 items-center justify-center rounded-lg border border-dashed">
                <Loader2 className="text-primary size-6 animate-spin" />
              </div>
            ) : (
              <InfluencersTable
                requests={requests}
                contentLabel={metrics?.contentDelivered ?? "-"}
                conversionLabel={
                  metrics?.conversion != null && metrics.conversion > 0
                    ? String(metrics.conversion)
                    : "-"
                }
              />
            )}
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1 px-1">
              <h3 className="text-foreground text-[16px] font-semibold">
                {t("campaign.overview.lastActivity")}
              </h3>
              <p className="text-muted-foreground text-sm">
                {t("campaign.overview.lastActivityDesc")}
              </p>
            </div>

            <Card className="border-border rounded-lg border bg-white p-5 shadow-none">
              <div className="flex flex-col gap-6">
                {requests.slice(0, 5).map((req) => {
                  const name =
                    req.influencer?.name ??
                    (req.influencer?.username
                      ? `@${req.influencer.username}`
                      : t("campaign.overview.unknownInfluencer"));
                  const label =
                    req.status === RequestStatus.Accepted
                      ? t("campaign.overview.acceptedInvite", { name })
                      : req.status === RequestStatus.Rejected
                        ? t("campaign.overview.rejectedInvite", { name })
                        : t("campaign.overview.newContent", { name });
                  const when = req.createdAt ? formatDate(req.createdAt) : "-";
                  return (
                    <div key={req.requestId ?? name} className="flex items-center gap-4">
                      <div className="bg-background text-foreground flex size-10 shrink-0 items-center justify-center rounded-full">
                        {req.status === RequestStatus.Accepted ? (
                          <Instagram className="size-4" />
                        ) : (
                          <Linkedin className="size-4" />
                        )}
                      </div>
                      <div className="flex flex-col gap-1">
                        <p className="text-foreground text-sm font-medium">{label}</p>
                        <p className="text-muted-foreground text-sm">{when}</p>
                      </div>
                    </div>
                  );
                })}
                {requests.length === 0 && !requestsLoading && (
                  <div className="py-2 text-center">
                    <p className="text-muted-foreground text-sm italic">
                      {t("campaign.overview.noActivity")}
                    </p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
