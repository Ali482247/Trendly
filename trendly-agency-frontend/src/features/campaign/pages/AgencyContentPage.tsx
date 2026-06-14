import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronRight, Download, Loader2, MoreHorizontal, Search, Upload } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { Button } from "@/shared/ui/Button";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import { useAgencyContentQuery, type AgencyContentItemDto } from "@/features/campaign/api/agency-campaigns";
import { cn } from "@/shared/utils";

type StatusFilter = "" | "Submitted" | "Approved" | "NeedsRevision";

const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  Submitted: { label: "На модерации", cls: "bg-[#e8e8e8] text-[#333]" },
  Approved: { label: "Одобрено", cls: "bg-[#1a1a1a] text-white" },
  NeedsRevision: { label: "Требует правок", cls: "bg-[#ef4444] text-white" },
  Rejected: { label: "Отклонено", cls: "bg-red-100 text-red-700" },
};

function initialsOf(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?"
  );
}


export function AgencyContentPage() {
  const { t } = useTranslation();
  useDocumentTitle(t("sidebar.contentPage", "Контент"));

  const query = useAgencyContentQuery();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("");

  const stats = query.data;
  const items = stats?.items ?? [];

  const filtered = items.filter((item) => {
    if (statusFilter && item.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    if (q && !item.influencerUsername.toLowerCase().includes(q) && !item.campaignName.toLowerCase().includes(q)) return false;
    return true;
  });

  const total = stats?.total ?? 0;
  const pending = stats?.pending ?? 0;
  const approved = stats?.approved ?? 0;
  const needsRevision = stats?.needsRevision ?? 0;

  return (
    <div className="h-full overflow-y-auto bg-white">
      <div className="px-8 py-6 flex flex-col gap-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>{t("sidebar.myCampaignsGroup", "Мои компании")}</span>
          <ChevronRight className="size-4" />
          <span className="font-medium text-foreground">{t("sidebar.contentPage", "Контент")}</span>
        </nav>

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {t("contentPage.title", "Контент")}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("contentPage.subtitle", "Управляйте заявками от ваших инфлюенсеров на кампании брендов")}
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button variant="outline" className="gap-2">
              <Download className="size-4" />
              {t("contentPage.downloadAll", "Скачать все")}
            </Button>
            <Button className="gap-2 bg-[#009CDE] text-white hover:bg-[#007ab8]">
              <Upload className="size-4" />
              {t("contentPage.uploadContent", "Загрузить контент")}
            </Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-4 gap-4">
          <ContentKpiCard
            icon="$"
            label={t("contentPage.totalMaterials", "Всего материалов")}
            value={String(total)}
            sub={t("contentPage.photoAndVideo", "Фото и видео")}
            active={statusFilter === ""}
            onClick={() => setStatusFilter("")}
          />
          <ContentKpiCard
            icon="$"
            label={t("contentPage.onModeration", "На модерации")}
            value={String(pending)}
            sub={t("contentPage.awaitingReview", "Ожидают проверки")}
            active={statusFilter === "Submitted"}
            onClick={() => setStatusFilter(statusFilter === "Submitted" ? "" : "Submitted")}
          />
          <ContentKpiCard
            icon="👤"
            label={t("contentPage.approved", "Одобрено")}
            value={String(approved)}
            sub={t("contentPage.readyToPublish", "Готово к публикации")}
            active={statusFilter === "Approved"}
            onClick={() => setStatusFilter(statusFilter === "Approved" ? "" : "Approved")}
          />
          <ContentKpiCard
            icon="👤"
            label={t("contentPage.needsRevision", "Требует правок")}
            value={String(needsRevision)}
            sub={t("contentPage.needsChanges", "Нужны изменения")}
            active={statusFilter === "NeedsRevision"}
            onClick={() => setStatusFilter(statusFilter === "NeedsRevision" ? "" : "NeedsRevision")}
          />
        </div>

        {/* Filters row */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name / @Nickname"
              className="h-9 rounded-lg border border-border pl-9 pr-3 text-sm outline-none focus:border-[#009CDE] w-52"
            />
          </div>
          <FilterSelect placeholder={t("contentPage.allCampaigns", "Все кампании")} />
          <FilterSelect placeholder={t("contentPage.allInfluencers", "Все инфлюенсеры")} />
          <FilterSelect placeholder={t("contentPage.status", "Статус")} />
          <FilterSelect placeholder={t("contentPage.type", "Тип")} />
          <Button className="ml-auto bg-[#009CDE] text-white hover:bg-[#007ab8]">
            {t("contentPage.newRequest", "Новая заявка")}
          </Button>
        </div>

        {/* Content Grid */}
        {query.isPending ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            {t("common.loading")}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center">
            <p className="text-sm text-muted-foreground">
              {t("contentPage.empty", "Нет материалов")}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-4">
            {filtered.map((item, i) => (
              <ContentCard key={`${item.iterationId}-${i}`} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ContentKpiCard({
  label,
  value,
  sub,
  active,
  onClick,
}: {
  icon: string;
  label: string;
  value: string;
  sub: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-xl border p-5 flex flex-col gap-2 text-left transition",
        active ? "border-[#009CDE] bg-[#009CDE]/5" : "border-border hover:border-gray-300"
      )}
    >
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-3xl font-bold text-foreground">{value}</span>
      <span className="text-xs text-muted-foreground">{sub}</span>
    </button>
  );
}

function ContentCard({ item }: { item: AgencyContentItemDto }) {
  const statusInfo = STATUS_LABELS[item.status] ?? STATUS_LABELS.Submitted;

  return (
    <div className="rounded-xl border border-border overflow-hidden flex flex-col">
      {/* Preview */}
      <div className="relative bg-[#d4d4d4] aspect-square flex items-center justify-center">
        {item.previewUrl ? (
          <img src={item.previewUrl} alt="" className="h-full w-full object-cover" />
        ) : null}
        {/* Status badge */}
        <span className={cn(
          "absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-semibold",
          statusInfo.cls
        )}>
          {statusInfo.label}
        </span>
        {/* Comment icon for NeedsRevision */}
        {item.status === "NeedsRevision" && (
          <div className="absolute top-3 right-3 size-7 rounded-full border-2 border-white bg-[#009CDE] flex items-center justify-center">
            <span className="text-white text-[10px]">💬</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Avatar className="size-7 shrink-0">
              <AvatarImage src={item.influencerAvatarUrl ?? undefined} />
              <AvatarFallback className="text-[10px] font-semibold">
                {initialsOf(item.influencerName)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-foreground truncate">@{item.influencerUsername}</p>
              <p className="text-[10px] text-muted-foreground truncate">{item.influencerName}</p>
            </div>
          </div>
          <button
            type="button"
            className="text-muted-foreground hover:text-foreground shrink-0"
          >
            <MoreHorizontal className="size-4" />
          </button>
        </div>

        <div>
          <p className="text-xs text-foreground font-medium line-clamp-2 leading-tight">
            {item.campaignName}
          </p>
        </div>

        <p className="text-[11px] text-[#009CDE]">
          {item.contentType}
          {item.postingDate && (
            <span className="text-muted-foreground"> • {item.postingDate}</span>
          )}
        </p>
      </div>
    </div>
  );
}

function FilterSelect({ placeholder }: { placeholder: string }) {
  return (
    <select className="h-9 rounded-lg border border-border px-3 text-sm text-foreground bg-white outline-none focus:border-[#009CDE] min-w-[130px]">
      <option value="">{placeholder}</option>
    </select>
  );
}
