import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronRight, Loader2, Search } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import { useAllApplicationsQuery, type ActiveCampaignRowDto } from "@/features/campaign/api/agency-campaigns";
import { cn } from "@/shared/utils";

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

const STATUS_COLORS: Record<string, string> = {
  Accepted: "bg-green-50 text-green-700",
  Pending: "bg-amber-50 text-amber-700",
  Completed: "bg-blue-50 text-blue-700",
  Rejected: "bg-red-50 text-red-700",
  Withdrawn: "bg-gray-100 text-gray-500",
};

const STATUS_LABELS: Record<string, string> = {
  Accepted: "Принята",
  Pending: "На рассмотрении",
  Completed: "Завершена",
  Rejected: "Отклонена",
  Withdrawn: "Отозвана",
};

export function MyApplicationsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t("sidebar.myApplications", "Мои заявки"));

  const query = useAllApplicationsQuery();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterInfluencer, setFilterInfluencer] = useState("");

  const rows: ActiveCampaignRowDto[] = query.data ?? [];

  const filtered = rows.filter((r) => {
    const q = search.trim().toLowerCase();
    if (q && !r.campaignName.toLowerCase().includes(q) && !r.influencerName.toLowerCase().includes(q)) return false;
    if (filterStatus && r.applicationStatus !== filterStatus) return false;
    if (filterInfluencer && !r.influencerName.toLowerCase().includes(filterInfluencer.toLowerCase())) return false;
    return true;
  });

  const allStatuses = [...new Set(rows.map((r) => r.applicationStatus))];
  const allInfluencers = [...new Set(rows.map((r) => r.influencerName).filter(Boolean))];

  const counts = {
    all: rows.length,
    pending: rows.filter((r) => r.applicationStatus === "Pending").length,
    accepted: rows.filter((r) => r.applicationStatus === "Accepted").length,
    rejected: rows.filter((r) => r.applicationStatus === "Rejected").length,
  };

  return (
    <div className="h-full overflow-y-auto bg-white">
      <div className="px-8 py-6 flex flex-col gap-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>{t("sidebar.myCampaignsGroup", "Мои компании")}</span>
          <ChevronRight className="size-4" />
          <span className="font-medium text-foreground">{t("sidebar.myApplications", "Мои заявки")}</span>
        </nav>

        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {t("myApplications.title", "Мои заявки")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("myApplications.subtitle", "Все заявки инфлюенсеров агентства на участие в кампаниях")}
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-4 gap-4">
          <KpiCard label={t("myApplications.total", "Всего")} value={counts.all} />
          <KpiCard label={t("myApplications.pending", "На рассмотрении")} value={counts.pending} color="amber" />
          <KpiCard label={t("myApplications.accepted", "Принято")} value={counts.accepted} color="green" />
          <KpiCard label={t("myApplications.rejected", "Отклонено")} value={counts.rejected} color="red" />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("myApplications.searchPlaceholder", "Кампания / Инфлюенсер")}
              className="h-9 rounded-lg border border-border pl-9 pr-3 text-sm outline-none focus:border-[#009CDE] w-56"
            />
          </div>
          <FilterSelect
            placeholder={t("myApplications.filterInfluencer", "Инфлюенсер")}
            value={filterInfluencer}
            onChange={setFilterInfluencer}
            options={allInfluencers}
          />
          <FilterSelect
            placeholder={t("myApplications.filterStatus", "Статус")}
            value={filterStatus}
            onChange={setFilterStatus}
            options={allStatuses}
            labels={STATUS_LABELS}
          />
        </div>

        {/* Table */}
        {query.isPending ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            {t("common.loading")}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center">
            <p className="text-sm text-muted-foreground">
              {t("myApplications.empty", "Заявок нет")}
            </p>
          </div>
        ) : (
          <ApplicationsTable rows={filtered} />
        )}
      </div>
    </div>
  );
}

function ApplicationsTable({ rows }: { rows: ActiveCampaignRowDto[] }) {
  const { t } = useTranslation();
  return (
    <div className="rounded-xl border border-border overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-muted/30">
          <tr>
            <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground">
              {t("myApplications.colCampaign", "Кампания")}
            </th>
            <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground">
              {t("myApplications.colInfluencer", "Инфлюенсер")}
            </th>
            <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground">
              {t("myApplications.colStatus", "Статус")}
            </th>
            <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground">
              {t("myApplications.colDates", "Даты")}
            </th>
            <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground">
              {t("myApplications.colMetrics", "Метрики")}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row, i) => (
            <tr key={`${row.applicationId}-${i}`} className="hover:bg-muted/20 transition-colors">
              <td className="px-5 py-4">
                <div className="font-medium text-foreground">{row.campaignName}</div>
                {row.brandName && (
                  <div className="text-xs text-[#009CDE] mt-0.5">{row.brandName}</div>
                )}
              </td>
              <td className="px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <Avatar className="size-8 shrink-0">
                    <AvatarImage src={row.influencerAvatarUrl ?? undefined} />
                    <AvatarFallback className="text-xs font-semibold">
                      {initialsOf(row.influencerName || row.influencerUsername || "?")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    {row.influencerUsername && (
                      <div className="text-xs font-semibold text-foreground">
                        @{row.influencerUsername}
                      </div>
                    )}
                    <div className="text-xs text-muted-foreground truncate">{row.influencerName}</div>
                  </div>
                </div>
              </td>
              <td className="px-5 py-4">
                <span className={cn(
                  "rounded-md px-2.5 py-1 text-xs font-medium",
                  STATUS_COLORS[row.applicationStatus] ?? "bg-muted/60 text-muted-foreground"
                )}>
                  {STATUS_LABELS[row.applicationStatus] ?? row.applicationStatus}
                </span>
              </td>
              <td className="px-5 py-4">
                <div className="flex flex-col gap-0.5 text-xs">
                  {row.submissionDate && (
                    <span className="text-muted-foreground">
                      {t("myApplications.start", "Старт")}: <span className="text-foreground">{row.submissionDate}</span>
                    </span>
                  )}
                  {row.deadlineDate && (
                    <span className="text-muted-foreground">
                      {t("myApplications.deadline", "Дедлайн")}: <span className="text-foreground">{row.deadlineDate}</span>
                    </span>
                  )}
                  {!row.submissionDate && !row.deadlineDate && (
                    <span className="text-muted-foreground">—</span>
                  )}
                </div>
              </td>
              <td className="px-5 py-4">
                <div className="flex flex-col gap-0.5 text-xs">
                  <span className="text-muted-foreground">
                    {t("myApplications.reach", "Охват")}:{" "}
                    <span className="font-medium text-foreground">{formatNum(row.reach)}</span>
                  </span>
                  <span className="text-muted-foreground">
                    ER:{" "}
                    <span className="font-medium text-foreground">{row.engagement}%</span>
                  </span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function KpiCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color?: "amber" | "green" | "red";
}) {
  const valueColor =
    color === "amber"
      ? "text-amber-600"
      : color === "green"
      ? "text-green-600"
      : color === "red"
      ? "text-red-500"
      : "text-foreground";

  return (
    <div className="rounded-xl border border-border p-5 flex flex-col gap-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={cn("text-3xl font-bold", valueColor)}>{value}</span>
    </div>
  );
}

function FilterSelect({
  placeholder,
  value,
  onChange,
  options,
  labels,
}: {
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  labels?: Record<string, string>;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 rounded-lg border border-border px-3 text-sm text-foreground bg-white outline-none focus:border-[#009CDE] min-w-[140px]"
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {labels?.[o] ?? o}
        </option>
      ))}
    </select>
  );
}

function formatNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}
