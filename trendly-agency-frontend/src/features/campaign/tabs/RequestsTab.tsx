import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Inbox } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, LoadingState } from "@/shared/components/EmptyState";
import { Button } from "@/shared/ui/Button";
import { ROUTES } from "@/shared/constants";
import { Badge } from "@/shared/ui/Badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/Table";
import { SortIcon } from "@/shared/components/SortIcon";
import { PlatformIcon } from "@/shared/components/PlatformIcon";
import { useSortState } from "@/shared/hooks/useSortState";
import { useApiErrorMessage } from "@/shared/api/error-messages";
import {
  useCampaignRequestsQuery,
  useUpdateRequestStatusMutation,
} from "@/features/campaign/api/campaign-queries";
import { RequestStatus } from "@/features/campaign/types";
import type { CampaignRequest } from "@/features/campaign/types";
import { formatFollowers } from "@/features/campaign/utils/formatters";
import { formatUzsCurrency } from "@/shared/utils";

type SortField = "name" | "tags" | "followers" | "actions";

interface RequestsTableProps {
  requests: CampaignRequest[];
  campaignId: string;
}

function RequestsTable({ requests, campaignId }: RequestsTableProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { sortField, sortDir, toggleSort, getSortDir } = useSortState<SortField>("name");
  const resolveError = useApiErrorMessage();

  const updateStatus = useUpdateRequestStatusMutation(campaignId);

  function handleUpdate(requestId: string | undefined, status: RequestStatus) {
    if (!requestId) return;
    updateStatus.mutate(
      { requestId, status },
      {
        onSuccess: () =>
          toast.success(
            status === RequestStatus.Accepted
              ? t("campaign.requests.acceptSuccess", "Request accepted")
              : t("campaign.requests.rejectSuccess", "Request rejected")
          ),
        onError: (err) => toast.error(resolveError(err)),
      }
    );
  }

  function statusBadge(status?: RequestStatus) {
    if (!status || status === RequestStatus.Pending) return null;
    const label =
      status === RequestStatus.Accepted
        ? t("campaign.requests.statusAccepted", "Accepted")
        : status === RequestStatus.Rejected
          ? t("campaign.requests.statusRejected", "Rejected")
          : status === RequestStatus.Withdrawn
            ? t("campaign.requests.statusWithdrawn", "Withdrawn")
            : t("campaign.requests.statusCompleted", "Completed");
    const tone =
      status === RequestStatus.Accepted
        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
        : status === RequestStatus.Rejected
          ? "border-red-200 bg-red-50 text-red-700"
          : status === RequestStatus.Withdrawn
            ? "border-gray-200 bg-gray-50 text-gray-600"
            : "border-blue-200 bg-blue-50 text-blue-700";
    return (
      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${tone}`}>
        {label}
      </span>
    );
  }

  const sorted = [...requests].sort((a, b) => {
    let va: string | number = "";
    let vb: string | number = "";
    if (sortField === "name") {
      va = a.influencer?.name ?? a.influencer?.username ?? "";
      vb = b.influencer?.name ?? b.influencer?.username ?? "";
    } else if (sortField === "followers") {
      va = a.influencer?.followerCount ?? 0;
      vb = b.influencer?.followerCount ?? 0;
    }
    if (va < vb) return sortDir === "asc" ? -1 : 1;
    if (va > vb) return sortDir === "asc" ? 1 : -1;
    return 0;
  });

  function th(label: string, field: SortField) {
    return (
      <TableHead
        className="text-muted-foreground h-12 cursor-pointer text-sm font-medium select-none"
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
    <div className="border-border rounded-lg border bg-white">
      <Table>
        <TableHeader>
          <TableRow className="border-border">
            {th(t("campaign.requests.columns.requests"), "name")}
            {th(t("campaign.requests.columns.tags"), "tags")}
            {th(t("campaign.requests.columns.followers"), "followers")}
            {th(t("campaign.requests.columns.actions"), "actions")}
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.map((req) => {
            const inf = req.influencer;
            const displayName =
              inf?.name ??
              (inf?.username ? `@${inf.username}` : t("campaign.requests.unknownInfluencer"));
            const initials = displayName
              .split(" ")
              .map((w) => w[0])
              .slice(0, 2)
              .join("")
              .toUpperCase();

            const er = inf?.engagementRate;
            const postPrice = inf?.postPrice ?? req.proposedPrice;
            const tags = inf?.tags ?? [];

            return (
              <TableRow key={req.requestId ?? req.campaignId} className="border-border h-14">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="size-10">
                      <AvatarImage src={inf?.avatarUrl} alt={displayName} />
                      <AvatarFallback className="text-foreground text-[12px] font-semibold">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col gap-1">
                      <span className="text-foreground text-sm leading-[14px] font-medium">
                        {displayName}
                      </span>
                      <div className="text-muted-foreground flex items-center gap-1.5 text-sm">
                        {er != null && (
                          <span>
                            {t("campaign.requests.er")}: {er}%
                          </span>
                        )}
                        {postPrice != null && (
                          <span>
                            {t("campaign.requests.post")}: {formatUzsCurrency(postPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </TableCell>

                <TableCell>
                  <div className="flex flex-wrap gap-1.5">
                    {tags.length > 0 ? (
                      tags.map((tag) => (
                        <Badge
                          key={tag}
                          variant="secondary"
                          className="bg-background text-secondary-foreground hover:bg-background rounded-full px-2.5 py-0.5 text-[12px] font-semibold shadow-none"
                        >
                          {tag}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-muted-foreground text-sm">-</span>
                    )}
                  </div>
                </TableCell>

                <TableCell>
                  <div className="flex items-center gap-1.5">
                    <PlatformIcon platform={inf?.platform} />
                    <span className="text-foreground text-sm">
                      {formatFollowers(inf?.followerCount)}
                    </span>
                  </div>
                </TableCell>

                <TableCell>
                  <div className="flex items-center gap-2">
                    {req.status !== RequestStatus.Pending ? (
                      <>
                        {statusBadge(req.status)}
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-border hover:bg-secondary h-9 rounded-md bg-white text-sm font-medium"
                          onClick={() => navigate(ROUTES.Chat)}
                        >
                          {t("sidebar.chat")}
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-border hover:bg-secondary h-9 rounded-md bg-white text-sm font-medium"
                          disabled={updateStatus.isPending}
                          onClick={() => handleUpdate(req.requestId, RequestStatus.Rejected)}
                        >
                          {t("campaign.requests.reject")}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-border hover:bg-secondary h-9 rounded-md bg-white text-sm font-medium"
                          onClick={() => navigate(ROUTES.Chat)}
                        >
                          {t("sidebar.chat")}
                        </Button>
                        <Button
                          size="sm"
                          className="bg-primary hover:bg-primary/90 h-9 rounded-md text-sm font-medium text-white"
                          disabled={updateStatus.isPending}
                          onClick={() => handleUpdate(req.requestId, RequestStatus.Accepted)}
                        >
                          {t("campaign.requests.accept")}
                        </Button>
                      </>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

function EmptyRequests() {
  const { t } = useTranslation();
  return (
    <EmptyState
      icon={Inbox}
      title={t("campaign.requests.emptyTitle")}
      description={t("campaign.requests.emptyDescription")}
    />
  );
}

interface RequestsTabProps {
  campaignId: string;
}

export function RequestsTab({ campaignId }: RequestsTabProps) {
  const { data: requests = [], isLoading } = useCampaignRequestsQuery(campaignId);

  if (isLoading) {
    return <LoadingState />;
  }

  if (requests.length === 0) {
    return (
      <div className="px-8 py-4">
        <EmptyRequests />
      </div>
    );
  }

  return (
    <div className="px-8 py-4">
      <RequestsTable requests={requests} campaignId={campaignId} />
    </div>
  );
}
