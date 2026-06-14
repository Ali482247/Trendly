import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Download, Loader2, Search } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { Button } from "@/shared/ui/Button";
import { campaignDetailUrl } from "@/shared/constants";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import { useActiveCampaignsQuery, type ActiveCampaignRowDto } from "@/features/campaign/api/agency-campaigns";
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

const CSV_HEADERS = [
  "Campaign",
  "Brand",
  "Influencer",
  "Username",
  "Status",
  "Submission date",
  "Deadline date",
  "Reach",
  "Engagement",
  "Niche",
];

function csvCell(value: string | number | null | undefined): string {
  const text = value == null ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

function downloadCsv(filename: string, rows: ActiveCampaignRowDto[]): void {
  const csvRows = [
    CSV_HEADERS.map(csvCell).join(","),
    ...rows.map((row) =>
      [
        row.campaignName,
        row.brandName,
        row.influencerName,
        row.influencerUsername ? `@${row.influencerUsername}` : "",
        row.applicationStatus,
        row.submissionDate,
        row.deadlineDate,
        row.reach,
        row.engagement,
        row.niche,
      ]
        .map(csvCell)
        .join(",")
    ),
  ];
  const blob = new Blob([`\uFEFF${csvRows.join("\r\n")}`], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function ActiveCampaignsListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  useDocumentTitle(t("sidebar.activeCampaigns", "Активные компании"));

  const query = useActiveCampaignsQuery();
  const [search, setSearch] = useState("");
  const [filterInfluencer, setFilterInfluencer] = useState("");
  const [filterBrand, setFilterBrand] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const rows: ActiveCampaignRowDto[] = query.data ?? [];

  const filtered = rows.filter((r) => {
    const q = search.trim().toLowerCase();
    if (q && !r.campaignName.toLowerCase().includes(q) && !r.influencerName.toLowerCase().includes(q)) return false;
    if (filterInfluencer && !r.influencerName.toLowerCase().includes(filterInfluencer.toLowerCase())) return false;
    if (filterBrand && r.brandName && !r.brandName.toLowerCase().includes(filterBrand.toLowerCase())) return false;
    if (filterStatus && r.applicationStatus !== filterStatus) return false;
    return true;
  });

  const allStatuses = [...new Set(rows.map((r) => r.applicationStatus))];
  const openCampaign = (row: ActiveCampaignRowDto) => {
    navigate(campaignDetailUrl(row.campaignId), { state: { activeCampaign: row } });
  };
  const handleDownloadCsv = () => {
    const date = new Date().toISOString().slice(0, 10);
    downloadCsv(`active-campaigns-${date}.csv`, filtered);
  };

  return (
    <div className="h-full overflow-y-auto bg-white">
      <div className="px-8 py-6 flex flex-col gap-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>{t("sidebar.myCampaignsGroup", "Мои компании")}</span>
          <ChevronRight className="size-4" />
          <span className="font-medium text-foreground">{t("sidebar.activeCampaigns", "Активные компании")}</span>
        </nav>

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {t("activeCampaigns.title", "Активные компании")}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("activeCampaigns.subtitle", "Видите все кампании, в которых участвуют ваши инфлюенсеры, и отслеживайте статусы заявок, ход выполнения и результаты.")}
            </p>
          </div>
          <Button
            variant="outline"
            className="shrink-0 gap-2"
            disabled={filtered.length === 0}
            onClick={handleDownloadCsv}
          >
            <Download className="size-4" />
            {t("activeCampaigns.downloadCsv", "Скачать CSV/XLSX")}
          </Button>
        </div>

        {/* Filters */}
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
          <FilterSelect
            placeholder={t("activeCampaigns.filterInfluencer", "Инфлюенсер")}
            value={filterInfluencer}
            onChange={setFilterInfluencer}
            options={[...new Set(rows.map((r) => r.influencerName).filter(Boolean))]}
          />
          <FilterSelect
            placeholder={t("activeCampaigns.filterBrand", "Бренд")}
            value={filterBrand}
            onChange={setFilterBrand}
            options={[...new Set(rows.map((r) => r.brandName ?? "").filter(Boolean))]}
          />
          <FilterSelect
            placeholder={t("activeCampaigns.filterStatus", "Статус")}
            value={filterStatus}
            onChange={setFilterStatus}
            options={allStatuses}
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
              {t("activeCampaigns.empty", "Нет активных кампаний")}
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/30">
                <tr>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground">
                    <div className="flex items-center gap-1.5 cursor-pointer hover:text-foreground">
                      {t("activeCampaigns.colCampaign", "Кампания")}
                      <ChevronRight className="size-3 rotate-90" />
                    </div>
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground">
                    <div className="flex items-center gap-1.5 cursor-pointer hover:text-foreground">
                      {t("activeCampaigns.colInfluencer", "Инфлюенсер")}
                      <ChevronRight className="size-3 rotate-90" />
                    </div>
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground">
                    {t("activeCampaigns.colStatus", "Статус")}
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground">
                    <div className="flex items-center gap-1.5 cursor-pointer hover:text-foreground">
                      {t("activeCampaigns.colDates", "Даты")}
                      <ChevronRight className="size-3 rotate-90" />
                    </div>
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-muted-foreground">
                    <div className="flex items-center gap-1.5 cursor-pointer hover:text-foreground">
                      {t("activeCampaigns.colMetrics", "Метрики")}
                      <ChevronRight className="size-3 rotate-90" />
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((row, i) => (
                  <tr
                    key={`${row.campaignId}-${i}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => openCampaign(row)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        openCampaign(row);
                      }
                    }}
                    className="cursor-pointer transition-colors hover:bg-muted/20 focus-visible:bg-muted/30 focus-visible:outline-none"
                  >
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
                      {row.niche && (
                        <span className="rounded-md bg-muted/60 px-2.5 py-1 text-xs font-medium text-foreground">
                          {row.niche}
                        </span>
                      )}
                      {!row.niche && (
                        <span className={cn(
                          "rounded-md px-2.5 py-1 text-xs font-medium",
                          STATUS_COLORS[row.applicationStatus] ?? "bg-muted/60 text-muted-foreground"
                        )}>
                          {row.applicationStatus}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-col gap-0.5 text-xs">
                        {row.submissionDate && (
                          <span className="text-muted-foreground">
                            {t("activeCampaigns.submission", "Подача")}: <span className="text-foreground">{row.submissionDate}</span>
                          </span>
                        )}
                        {row.deadlineDate && (
                          <span className="text-muted-foreground">
                            {t("activeCampaigns.deadline", "Дедлайн")}: <span className="text-foreground">{row.deadlineDate}</span>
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
                          {t("activeCampaigns.reach", "Охват")}: <span className="font-medium text-foreground">{formatNum(row.reach)}</span>
                        </span>
                        <span className="text-muted-foreground">
                          {t("activeCampaigns.engagement", "Вовлеченность")}: <span className="font-medium text-foreground">{row.engagement}%</span>
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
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
      className="h-9 rounded-lg border border-border px-3 text-sm text-foreground bg-white outline-none focus:border-[#009CDE] min-w-[130px]"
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
