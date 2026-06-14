import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Search,
  Plus,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
  Scale,
  ChevronRight,
} from "lucide-react";
import { Input } from "@/shared/ui/Input";
import { Button } from "@/shared/ui/Button";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { Skeleton } from "@/shared/ui/Skeleton";
import { StatCard } from "@/shared/components/StatCard";
import { EmptyState } from "@/shared/components/EmptyState";
import { ROUTES, disputeDetailUrl } from "@/shared/constants";
import { useCampaignDisputesQuery } from "@/features/disputes/api/queries";
import { formatDate } from "@/shared/utils/format-date";
import { getInitials } from "@/shared/utils/get-initials";
import type { ApplicationDto, DisputeDto, DisputeStatus } from "@/shared/api/backend";

function statusBadgeClass(status: DisputeStatus): string {
  switch (status) {
    case "Open":
    case "UnderReview":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "ResolvedForInitiator":
    case "ResolvedForRespondent":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Cancelled":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-gray-50 text-gray-500 border-gray-200";
  }
}

const RECOMMENDATIONS = [
  {
    id: "1",
    titleKey: "campaign.disputes.rec1Title",
    fallback: "Document everything",
    descKey: "campaign.disputes.rec1Desc",
    descFallback: "Keep all communication records and screenshots for evidence",
  },
  {
    id: "2",
    titleKey: "campaign.disputes.rec2Title",
    fallback: "Set clear expectations",
    descKey: "campaign.disputes.rec2Desc",
    descFallback: "Ensure the brief covers all requirements in detail before starting",
  },
  {
    id: "3",
    titleKey: "campaign.disputes.rec3Title",
    fallback: "Use iteration process",
    descKey: "campaign.disputes.rec3Desc",
    descFallback: "Request iterations before opening a formal dispute",
  },
];

interface DisputesTabProps {
  campaignId?: string;
}

export function DisputesTab({ campaignId }: DisputesTabProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const { data: pairs = [], isLoading } = useCampaignDisputesQuery(campaignId);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return pairs;
    return pairs.filter(({ dispute, application }) => {
      return (
        dispute.reason.toLowerCase().includes(needle) ||
        (dispute.details ?? "").toLowerCase().includes(needle) ||
        (application.influencerFullName ?? "").toLowerCase().includes(needle) ||
        (application.influencerHandle ?? "").toLowerCase().includes(needle)
      );
    });
  }, [pairs, search]);

  const stats = useMemo(() => {
    const list = pairs.map((p) => p.dispute);
    const inProgress = list.filter((d) => d.status === "Open" || d.status === "UnderReview").length;
    const solved = list.filter(
      (d) => d.status === "ResolvedForInitiator" || d.status === "ResolvedForRespondent"
    ).length;
    return {
      overall: list.length,
      inProgress,
      solved,
      rejected: list.filter((d) => d.status === "Cancelled").length,
    };
  }, [pairs]);

  return (
    <div className="flex flex-col gap-6 px-8 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              placeholder={t("disputes.searchPlaceholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border-border h-9 w-[240px] pl-9 text-sm"
            />
          </div>
        </div>
        <Button
          size="sm"
          onClick={() => {
            const url = campaignId
              ? `${ROUTES.CreateDispute}?campaignId=${encodeURIComponent(campaignId)}`
              : ROUTES.CreateDispute;
            navigate(url);
          }}
        >
          <Plus className="size-4" />
          {t("campaign.disputes.createDispute")}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <StatCard
          title={t("disputes.stats.overall")}
          value={String(stats.overall)}
          icon={AlertTriangle}
        />
        <StatCard
          title={t("disputes.stats.inProgress")}
          value={String(stats.inProgress)}
          icon={Clock}
        />
        <StatCard
          title={t("disputes.stats.solved")}
          value={String(stats.solved)}
          icon={CheckCircle2}
        />
        <StatCard
          title={t("disputes.stats.rejected")}
          value={String(stats.rejected)}
          icon={XCircle}
        />
      </div>

      <section className="border-border flex flex-col gap-4 rounded-lg border bg-white p-5">
        <h3 className="text-foreground text-base font-semibold">
          {t("campaign.disputes.activeDisputes")}
        </h3>

        {isLoading ? (
          <div className="flex flex-col gap-3">
            {[0, 1, 2].map((i) => (
              <DisputeCardSkeleton key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Scale}
            title={t("disputes.emptyTitle")}
            description={t("disputes.emptyDescription")}
            size="section"
          />
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map(({ dispute, application }) => (
              <DisputeRow
                key={dispute.id}
                dispute={dispute}
                application={application}
                onClick={() => navigate(disputeDetailUrl(dispute.id))}
              />
            ))}
          </div>
        )}
      </section>

      <section className="border-border flex flex-col gap-4 rounded-lg border bg-white p-5">
        <h3 className="text-foreground text-base font-semibold">
          {t("campaign.disputes.recommendations")}
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {RECOMMENDATIONS.map((rec) => (
            <div
              key={rec.id}
              className="border-border flex flex-col gap-2 rounded-lg border bg-white p-4"
            >
              <h4 className="text-foreground text-sm font-semibold">
                {t(rec.titleKey, rec.fallback)}
              </h4>
              <p className="text-muted-foreground text-sm">{t(rec.descKey, rec.descFallback)}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function DisputeRow({
  dispute,
  application,
  onClick,
}: {
  dispute: DisputeDto;
  application: ApplicationDto;
  onClick: () => void;
}) {
  const { t } = useTranslation();
  const influencerName = application.influencerFullName ?? application.influencerHandle ?? "—";
  const handle = application.influencerHandle ? `@${application.influencerHandle}` : null;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onClick();
      }}
      className="border-border hover:border-primary/40 group flex cursor-pointer items-center gap-4 rounded-lg border bg-white p-4 transition"
    >
      <Avatar className="size-10 shrink-0">
        <AvatarImage src={application.influencerAvatarUrl ?? undefined} alt={influencerName} />
        <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
          {getInitials(influencerName)}
        </AvatarFallback>
      </Avatar>

      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="text-foreground truncate text-sm font-semibold">
            {t(`disputes.reasons.${reasonKey(dispute.reason)}`, dispute.reason)}
          </h4>
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadgeClass(dispute.status)}`}
          >
            {t(`disputes.status.${dispute.status}`)}
          </span>
        </div>
        <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <span className="text-foreground truncate font-medium">{influencerName}</span>
          {handle ? <span>{handle}</span> : null}
          <span aria-hidden>·</span>
          <span>
            {t("common.created")}: {formatDate(dispute.createdAt)}
          </span>
          <span aria-hidden>·</span>
          <span>
            {t("common.updated")}: {formatDate(dispute.updatedAt)}
          </span>
        </div>
      </div>

      <ChevronRight className="text-muted-foreground group-hover:text-primary size-4 shrink-0 transition" />
    </div>
  );
}

function DisputeCardSkeleton() {
  return (
    <div className="border-border flex items-center gap-4 rounded-lg border bg-white p-4">
      <Skeleton className="size-10 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  );
}

function reasonKey(reason: string): string {
  if (!reason) return "other";
  return reason.charAt(0).toLowerCase() + reason.slice(1);
}
