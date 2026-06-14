import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ChevronRight, Loader2, Search } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import { usePendingApplicationsQuery, type ActiveCampaignRowDto } from "@/features/campaign/api/agency-campaigns";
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

export function ActiveApplicationsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t("sidebar.activeApplications", "Активные заявки"));

  const query = usePendingApplicationsQuery();
  const [search, setSearch] = useState("");
  const [filterInfluencer, setFilterInfluencer] = useState("");
  const [filterBrand, setFilterBrand] = useState("");

  const rows: ActiveCampaignRowDto[] = query.data ?? [];

  const filtered = rows.filter((r) => {
    const q = search.trim().toLowerCase();
    if (q && !r.campaignName.toLowerCase().includes(q) && !r.influencerName.toLowerCase().includes(q)) return false;
    if (filterInfluencer && !r.influencerName.toLowerCase().includes(filterInfluencer.toLowerCase())) return false;
    if (filterBrand && r.brandName && !r.brandName.toLowerCase().includes(filterBrand.toLowerCase())) return false;
    return true;
  });

  const allInfluencers = [...new Set(rows.map((r) => r.influencerName).filter(Boolean))];
  const allBrands = [...new Set(rows.map((r) => r.brandName ?? "").filter(Boolean))];

  return (
    <div className="h-full overflow-y-auto bg-white">
      <div className="px-8 py-6 flex flex-col gap-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>{t("sidebar.myCampaignsGroup", "Мои компании")}</span>
          <ChevronRight className="size-4" />
          <span className="font-medium text-foreground">{t("sidebar.activeApplications", "Активные заявки")}</span>
        </nav>

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {t("activeApplications.title", "Активные заявки")}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("activeApplications.subtitle", "Заявки инфлюенсеров агентства, ожидающие решения бренда")}
            </p>
          </div>
          <div className="shrink-0 rounded-full bg-amber-50 px-4 py-1.5 text-sm font-semibold text-amber-700">
            {rows.length} {t("activeApplications.awaiting", "ожидают")}
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("activeApplications.searchPlaceholder", "Кампания / Инфлюенсер")}
              className="h-9 rounded-lg border border-border pl-9 pr-3 text-sm outline-none focus:border-[#009CDE] w-56"
            />
          </div>
          <FilterSelect
            placeholder={t("activeApplications.filterInfluencer", "Инфлюенсер")}
            value={filterInfluencer}
            onChange={setFilterInfluencer}
            options={allInfluencers}
          />
          <FilterSelect
            placeholder={t("activeApplications.filterBrand", "Бренд")}
            value={filterBrand}
            onChange={setFilterBrand}
            options={allBrands}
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
              {t("activeApplications.empty", "Активных заявок нет")}
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/30">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground">
                    {t("activeApplications.colCampaign", "Кампания")}
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground">
                    {t("activeApplications.colInfluencer", "Инфлюенсер")}
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground">
                    {t("activeApplications.colDates", "Даты")}
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground">
                    {t("activeApplications.colMetrics", "Метрики")}
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground">
                    {t("activeApplications.colStatus", "Статус")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((row, i) => (
                  <PendingRow key={`${row.applicationId}-${i}`} row={row} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function PendingRow({ row }: { row: ActiveCampaignRowDto }) {
  const { t } = useTranslation();
  return (
    <tr className="hover:bg-muted/20 transition-colors">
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
        <div className="flex flex-col gap-0.5 text-xs">
          {row.submissionDate && (
            <span className="text-muted-foreground">
              {t("activeApplications.start", "Старт")}: <span className="text-foreground">{row.submissionDate}</span>
            </span>
          )}
          {row.deadlineDate && (
            <span className="text-muted-foreground">
              {t("activeApplications.deadline", "Дедлайн")}: <span className="text-foreground">{row.deadlineDate}</span>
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
            {t("activeApplications.reach", "Охват")}:{" "}
            <span className="font-medium text-foreground">{formatNum(row.reach)}</span>
          </span>
          <span className="text-muted-foreground">
            ER:{" "}
            <span className="font-medium text-foreground">{row.engagement}%</span>
          </span>
        </div>
      </td>
      <td className="px-5 py-4">
        <span className={cn(
          "rounded-md px-2.5 py-1 text-xs font-medium",
          "bg-amber-50 text-amber-700"
        )}>
          {t("activeApplications.statusPending", "На рассмотрении")}
        </span>
      </td>
    </tr>
  );
}

function FilterSelect({
  placeholder,
  value,
  onChange,
  options,
}: {
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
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
          {o}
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
