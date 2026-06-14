import { useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  Loader2,
  TrendingUp,
  DollarSign,
  Briefcase,
  CheckCircle2,
  Clock,
  XCircle,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { Button } from "@/shared/ui/Button";
import { cn } from "@/shared/utils";
import {
  useOverviewQuery,
  useContractQuery,
  useHistoryQuery,
  useCampaignsQuery,
  useProposeChangeMutation,
  type MyInfluencerOverviewDto,
  type MyInfluencerContractDto,
  type ContractHistoryItemDto,
  type MyInfluencerCampaignsDto,
  type ProposeContractChangeRequest,
} from "@/features/influencer/api/my-influencer-detail";

type Tab = "overview" | "contract" | "history" | "campaigns" | "analytics";

function fmt(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(n);
}

function fmtMoney(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M ₽`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K ₽`;
  return `${n} ₽`;
}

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

// ─── Main Page ────────────────────────────────────────────────────────────────

export function MyInfluencerDetailPage() {
  const { id: profileId = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();

  const state = (location.state ?? {}) as {
    name?: string;
    avatarUrl?: string;
    username?: string;
  };

  const [activeTab, setActiveTab] = useState<Tab>("overview");

  const overviewQuery = useOverviewQuery(profileId);
  const displayName = state.name ?? "Инфлюенсер";
  const displayAvatar = state.avatarUrl;
  const displayUsername = state.username ?? "";

  const tabs: { key: Tab; label: string }[] = [
    { key: "overview", label: t("myInfluencerDetail.tabs.overview", "Обзор") },
    { key: "contract", label: t("myInfluencerDetail.tabs.contract", "Условия") },
    { key: "history", label: t("myInfluencerDetail.tabs.history", "История") },
    { key: "campaigns", label: t("myInfluencerDetail.tabs.campaigns", "Кампании") },
    { key: "analytics", label: t("myInfluencerDetail.tabs.analytics", "Аналитика") },
  ];

  return (
    <div className="flex h-full flex-col overflow-hidden bg-white">
      {/* Header */}
      <div className="border-border shrink-0 border-b px-8 pt-6 pb-0">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-4 flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition"
        >
          <ArrowLeft className="size-4" />
          {t("common.back", "Назад")}
        </button>

        <div className="flex items-center gap-4 pb-5">
          <Avatar className="size-14 shrink-0">
            <AvatarImage src={displayAvatar} alt={displayName} />
            <AvatarFallback className="text-base font-semibold">
              {initialsOf(displayName)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{displayName}</h1>
            {displayUsername && (
              <p className="text-sm text-muted-foreground">@{displayUsername}</p>
            )}
          </div>
          <span className="ml-auto rounded-full bg-[#009CDE]/10 px-3 py-1 text-xs font-semibold text-[#009CDE]">
            {t("myInfluencerDetail.inWork", "В работе")}
          </span>
        </div>

        {/* Tabs */}
        <div className="flex gap-6">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "pb-3 text-sm font-medium transition border-b-2 -mb-px",
                activeTab === tab.key
                  ? "border-[#009CDE] text-[#009CDE]"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === "overview" && (
          <OverviewTab profileId={profileId} data={overviewQuery.data} loading={overviewQuery.isPending} />
        )}
        {activeTab === "contract" && (
          <ContractTab profileId={profileId} />
        )}
        {activeTab === "history" && (
          <HistoryTab profileId={profileId} />
        )}
        {activeTab === "campaigns" && (
          <CampaignsTab profileId={profileId} />
        )}
        {activeTab === "analytics" && (
          <AnalyticsTab />
        )}
      </div>
    </div>
  );
}

// ─── Overview Tab ─────────────────────────────────────────────────────────────

function OverviewTab({
  profileId: _profileId,
  data,
  loading,
}: {
  profileId: string;
  data: MyInfluencerOverviewDto | undefined;
  loading: boolean;
}) {
  const { t } = useTranslation();

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 p-16 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        {t("common.loading", "Загрузка...")}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center gap-2 py-16 text-sm text-muted-foreground">
        {t("myInfluencerDetail.overview.noData", "Данные не найдены")}
      </div>
    );
  }

  const d = data;

  const maxRevenue = Math.max(...d.revenueHistory.map((p) => p.value), 1);
  const chartH = 100;
  const chartW = 400;
  const pts = d.revenueHistory.map((p, i) => {
    const x = (i / Math.max(d.revenueHistory.length - 1, 1)) * chartW;
    const y = chartH - (p.value / maxRevenue) * chartH;
    return `${x},${y}`;
  });

  return (
    <div className="px-8 py-6 flex flex-col gap-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-3 gap-4">
        <KpiCard
          icon={<Briefcase className="size-5 text-[#009CDE]" />}
          label={t("myInfluencerDetail.overview.campaigns", "Совместные кампании")}
          value={String(d.totalCampaigns)}
          delta={`+${d.totalCampaignsDelta}%`}
        />
        <KpiCard
          icon={<DollarSign className="size-5 text-green-500" />}
          label={t("myInfluencerDetail.overview.revenue", "Суммарный доход")}
          value={fmtMoney(d.totalRevenue)}
          delta="+12%"
        />
        <KpiCard
          icon={<TrendingUp className="size-5 text-purple-500" />}
          label={t("myInfluencerDetail.overview.agencyShare", "Доля агентства")}
          value={fmtMoney(d.agencyShare)}
          delta="+8%"
        />
      </div>

      <div className="grid grid-cols-5 gap-6">
        {/* Left: Audience + Chart */}
        <div className="col-span-3 flex flex-col gap-6">
          {/* Audience Demographics */}
          <div className="rounded-xl border border-border p-5 flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-foreground">
              {t("myInfluencerDetail.overview.audience", "Аудитория")}
            </h3>

            <div className="grid grid-cols-3 gap-6">
              {/* Gender */}
              <div>
                <p className="text-xs text-muted-foreground mb-2">
                  {t("myInfluencerDetail.overview.gender", "Пол")}
                </p>
                {d.gender && (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <div className="h-2 rounded-full bg-[#009CDE]" style={{ width: `${d.gender.malePercent}%` }} />
                      <span className="text-xs text-muted-foreground">{d.gender.malePercent}% М</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-2 rounded-full bg-pink-400" style={{ width: `${d.gender.femalePercent}%` }} />
                      <span className="text-xs text-muted-foreground">{d.gender.femalePercent}% Ж</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Age */}
              <div>
                <p className="text-xs text-muted-foreground mb-2">
                  {t("myInfluencerDetail.overview.age", "Возраст")}
                </p>
                <div className="flex flex-col gap-1">
                  {d.ageGroups.map((ag) => (
                    <div key={ag.range} className="flex items-center justify-between gap-2">
                      <span className="text-xs text-muted-foreground">{ag.range}</span>
                      <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full bg-[#009CDE]" style={{ width: `${ag.percent}%` }} />
                      </div>
                      <span className="text-xs font-medium text-foreground w-8 text-right">{ag.percent}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Geography */}
              <div>
                <p className="text-xs text-muted-foreground mb-2">
                  {t("myInfluencerDetail.overview.geography", "География")}
                </p>
                <div className="flex flex-col gap-1">
                  {d.geography.map((g) => (
                    <div key={g.country} className="flex items-center justify-between gap-2">
                      <span className="text-xs text-muted-foreground truncate">{g.country}</span>
                      <span className="text-xs font-medium text-foreground">{g.percent}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Revenue Chart */}
          <div className="rounded-xl border border-border p-5 flex flex-col gap-3">
            <h3 className="text-sm font-semibold text-foreground">
              {t("myInfluencerDetail.overview.revenueChart", "Динамика дохода")}
            </h3>
            <div className="relative">
              <svg
                viewBox={`0 0 ${chartW} ${chartH + 20}`}
                className="w-full"
                preserveAspectRatio="none"
                style={{ height: 120 }}
              >
                {/* Grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map((f) => (
                  <line
                    key={f}
                    x1={0}
                    y1={chartH * (1 - f)}
                    x2={chartW}
                    y2={chartH * (1 - f)}
                    stroke="#e5e7eb"
                    strokeWidth={0.5}
                  />
                ))}
                {/* Area fill */}
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#009CDE" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#009CDE" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {pts.length > 1 && (
                  <>
                    <polyline
                      points={pts.join(" ")}
                      fill="none"
                      stroke="#009CDE"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <polygon
                      points={`0,${chartH} ${pts.join(" ")} ${chartW},${chartH}`}
                      fill="url(#revGrad)"
                    />
                  </>
                )}
                {/* Month labels */}
                {d.revenueHistory.map((p, i) => {
                  const x = (i / Math.max(d.revenueHistory.length - 1, 1)) * chartW;
                  return (
                    <text
                      key={p.month}
                      x={x}
                      y={chartH + 16}
                      textAnchor="middle"
                      fontSize={8}
                      fill="#9ca3af"
                    >
                      {p.month}
                    </text>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Content Types Table */}
          <div className="rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/40">
                <tr>
                  <th className="px-4 py-2.5 text-left text-xs font-semibold text-muted-foreground">
                    {t("myInfluencerDetail.overview.contentType", "Тип контента")}
                  </th>
                  <th className="px-4 py-2.5 text-right text-xs font-semibold text-muted-foreground">
                    {t("myInfluencerDetail.overview.count", "Кол-во")}
                  </th>
                  <th className="px-4 py-2.5 text-right text-xs font-semibold text-muted-foreground">
                    {t("myInfluencerDetail.overview.avgViews", "Ср. просмотры")}
                  </th>
                  <th className="px-4 py-2.5 text-right text-xs font-semibold text-muted-foreground">
                    {t("myInfluencerDetail.overview.avgLikes", "Ср. лайки")}
                  </th>
                  <th className="px-4 py-2.5 text-right text-xs font-semibold text-muted-foreground">ER</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {d.contentTypes.map((row) => (
                  <tr key={row.type} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium text-foreground">{row.type}</td>
                    <td className="px-4 py-3 text-right text-muted-foreground">{row.count.toLocaleString()}</td>
                    <td className="px-4 py-3 text-right text-muted-foreground">{fmt(row.avgViews)}</td>
                    <td className="px-4 py-3 text-right text-muted-foreground">{fmt(row.avgLikes)}</td>
                    <td className="px-4 py-3 text-right text-muted-foreground">{row.er}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Engagement + Collabs + Audience Quality */}
        <div className="col-span-2 flex flex-col gap-6">
          {/* Engagement Metrics */}
          <div className="rounded-xl border border-border p-5 flex flex-col gap-3">
            <h3 className="text-sm font-semibold text-foreground">
              {t("myInfluencerDetail.overview.engagement", "Вовлеченность")}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <EngagementMetric label={t("myInfluencerDetail.overview.followers", "Подписчики")} value={fmt(d.followers)} />
              <EngagementMetric label="ER" value={`${d.engagementRate}%`} highlight />
              <EngagementMetric label={t("myInfluencerDetail.overview.avgLikes", "Ср. лайки")} value={fmt(d.averageLikes)} />
              <EngagementMetric label={t("myInfluencerDetail.overview.avgViews", "Ср. просмотры")} value={fmt(d.averageViews)} />
            </div>
          </div>

          {/* Collabs */}
          {d.collabs.length > 0 && (
            <div className="rounded-xl border border-border p-5 flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-foreground">
                {t("myInfluencerDetail.overview.collabs", "Коллаборации")}
              </h3>
              <div className="flex flex-col gap-2">
                {d.collabs.map((c, i) => (
                  <div key={i} className="flex items-center gap-3 rounded-lg bg-muted/30 px-3 py-2.5">
                    <div className="size-8 rounded-full bg-muted/60 flex items-center justify-center text-xs font-bold text-muted-foreground shrink-0">
                      {c.brandName[0]}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground truncate">{c.brandName}</p>
                      <p className="text-xs text-muted-foreground truncate">{c.description}</p>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">{c.postCount} постов</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Audience Quality */}
          {d.audienceQuality && (
            <div className="rounded-xl border border-border p-5 flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-foreground">
                {t("myInfluencerDetail.overview.audienceQuality", "Качество аудитории")}
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <QualityCircle
                  label={t("myInfluencerDetail.overview.realFollowers", "Реальные")}
                  value={d.audienceQuality.realFollowers}
                  color="#22c55e"
                />
                <QualityCircle
                  label={t("myInfluencerDetail.overview.suspicious", "Подозрительные")}
                  value={d.audienceQuality.suspicious}
                  color="#f59e0b"
                />
                <QualityCircle
                  label={t("myInfluencerDetail.overview.massFollowing", "Массфоловинг")}
                  value={d.audienceQuality.massFollowing}
                  color="#ef4444"
                />
                <QualityCircle
                  label={t("myInfluencerDetail.overview.bots", "Боты")}
                  value={d.audienceQuality.bots}
                  color="#6b7280"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  icon,
  label,
  value,
  delta,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  delta: string;
}) {
  return (
    <div className="rounded-xl border border-border p-5 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="size-9 rounded-lg bg-muted/40 flex items-center justify-center">{icon}</div>
        <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">{delta}</span>
      </div>
      <div className="text-2xl font-bold text-foreground">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function EngagementMetric({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg bg-muted/30 p-3">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={cn("text-base font-bold", highlight ? "text-[#009CDE]" : "text-foreground")}>{value}</span>
    </div>
  );
}

function QualityCircle({ label, value, color }: { label: string; value: number; color: string }) {
  const r = 22;
  const circ = 2 * Math.PI * r;
  const dash = (value / 100) * circ;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg width={56} height={56} viewBox="0 0 56 56">
        <circle cx={28} cy={28} r={r} fill="none" stroke="#e5e7eb" strokeWidth={5} />
        <circle
          cx={28}
          cy={28}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={5}
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          transform="rotate(-90 28 28)"
        />
        <text x={28} y={32} textAnchor="middle" fontSize={11} fontWeight="700" fill={color}>
          {value}%
        </text>
      </svg>
      <span className="text-center text-[10px] text-muted-foreground leading-tight">{label}</span>
    </div>
  );
}

// ─── Contract Tab ─────────────────────────────────────────────────────────────

function ContractTab({ profileId }: { profileId: string }) {
  const { t } = useTranslation();
  const contractQuery = useContractQuery(profileId);
  const historyQuery = useHistoryQuery(profileId);
  const [modalOpen, setModalOpen] = useState(false);

  if (contractQuery.isPending) {
    return (
      <div className="flex items-center justify-center gap-2 p-16 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        {t("common.loading")}
      </div>
    );
  }

  const contract = contractQuery.data;
  const pending = contract?.pendingRequest;
  const historyItems = (historyQuery.data ?? []).slice(0, 3);

  const modelLabel: Record<string, string> = {
    Percentage: t("myInfluencerDetail.contract.modelPercentage", "Процентная модель"),
    Fixed: t("myInfluencerDetail.contract.modelFixed", "Фиксированная модель"),
    FullToInfluencer: t("myInfluencerDetail.contract.modelFull", "Весь доход инфлюенсеру"),
  };

  const currentModel = contract?.model ?? "Percentage";
  const commissionRate = contract?.commissionRate ?? 20;
  const influencerRate = contract?.influencerRate ?? 80;
  const isRejected = pending?.status === "Rejected";

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto px-8 py-6 flex flex-col gap-5" style={{ paddingBottom: 80 }}>
        {/* Rejection banner */}
        {isRejected && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-red-800">
                {t("myInfluencerDetail.contract.rejectedTitle", "Изменения условий отклонены")}
              </span>
              <p className="text-xs text-red-700 leading-relaxed max-w-md">
                {t("myInfluencerDetail.contract.rejectedDesc", "Инфлюенсер отклонил предложенные изменения условий. Действуют прежние условия сотрудничества. В ы можете отправить новый запрос с другими параметрами")}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {pending?.respondedAt && (
                <span className="rounded-lg bg-red-100 px-3 py-1.5 text-xs font-medium text-red-700">
                  {new Date(pending.respondedAt).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })}
                  <br />
                  <span className="text-red-500">{t("myInfluencerDetail.contract.rejected", "Отклонено")}</span>
                </span>
              )}
              {pending?.respondedByName && (
                <span className="rounded-lg bg-red-100 px-3 py-1.5 text-xs font-medium text-red-700">
                  {pending.respondedByName}
                  <br />
                  <span className="text-red-500">{t("myInfluencerDetail.contract.rejectedBy", "Отклонил")}</span>
                </span>
              )}
            </div>
          </div>
        )}

        {/* Pending banner */}
        {pending?.status === "Pending" && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-center gap-3">
            <Clock className="size-4 text-amber-600 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-800">
                {t("myInfluencerDetail.contract.pendingTitle", "Запрос на изменение условий")}
              </p>
              <p className="text-xs text-amber-600">
                {t("myInfluencerDetail.contract.pendingDesc", "Ожидает подтверждения инфлюенсера")}
              </p>
            </div>
          </div>
        )}

        {/* Current conditions section */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <h3 className="text-base font-semibold text-foreground">
              {t("myInfluencerDetail.contract.currentConditions", "Текущие условия")}
            </h3>
            <span className="rounded-full bg-[#009CDE] px-3 py-0.5 text-xs font-semibold text-white">
              {t("myInfluencerDetail.contract.active", "Действует")}
            </span>
          </div>

          {/* Contract card */}
          <div className="rounded-xl border border-border overflow-hidden">
            {/* Dark header */}
            <div className="bg-[#1a1a1a] px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-lg bg-white/10 flex items-center justify-center">
                  <span className="text-white font-bold text-sm">%</span>
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">{modelLabel[currentModel] ?? currentModel}</p>
                  <p className="text-white/60 text-xs">{t("myInfluencerDetail.contract.agencyCommission", "Комиссия агентства")}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-bold text-xl">{commissionRate}%</p>
                <p className="text-white/60 text-xs">{t("myInfluencerDetail.contract.fromRevenue", "От дохода")}</p>
              </div>
            </div>

            {/* Two share boxes */}
            <div className="grid grid-cols-2 divide-x divide-border">
              <div className="p-4 flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foreground">{t("myInfluencerDetail.contract.influencerShare", "Доход инфлюенсера")}</span>
                  <DollarSign className="size-4 text-muted-foreground" />
                </div>
                <span className="text-2xl font-bold text-foreground">{influencerRate}%</span>
              </div>
              <div className="p-4 flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-foreground">{t("myInfluencerDetail.contract.agencyShare", "Доход агентства")}</span>
                  <DollarSign className="size-4 text-muted-foreground" />
                </div>
                <span className="text-2xl font-bold text-foreground">{commissionRate}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Rejected request section */}
        {isRejected && pending && (
          <div className="flex flex-col gap-3">
            <h3 className="text-base font-semibold text-foreground">
              {t("myInfluencerDetail.contract.rejectedRequest", "Отклоненный запрос")}
            </h3>
            <div className="rounded-xl border border-border overflow-hidden">
              {/* Dark header */}
              <div className="bg-[#1a1a1a] px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="size-9 rounded-lg bg-white/10 flex items-center justify-center">
                    <span className="text-white font-bold text-sm">%</span>
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">
                      {modelLabel[pending.newModel] ?? t("myInfluencerDetail.contract.newModel2", "Новая модель")}
                    </p>
                    <p className="text-white/60 text-xs">{t("myInfluencerDetail.contract.percentFromRevenue", "% от дохода")}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-white font-bold text-xl">{pending.newCommissionRate}%</p>
                  <p className="text-white/60 text-xs">{t("myInfluencerDetail.contract.fromRevenue", "От дохода")}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 divide-x divide-border">
                <div className="flex flex-col divide-y divide-border">
                  <div className="p-4 flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-foreground">{t("myInfluencerDetail.contract.influencerShare", "Доход инфлюенсера")}</span>
                      <DollarSign className="size-4 text-muted-foreground" />
                    </div>
                    <span className="text-2xl font-bold text-foreground">{pending.newInfluencerRate}%</span>
                  </div>
                  <div className="p-4 flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-foreground">{t("myInfluencerDetail.contract.newAgencyRate", "Новая ставка агентства")}</span>
                      <DollarSign className="size-4 text-muted-foreground" />
                    </div>
                    <span className="text-2xl font-bold text-foreground">{pending.newCommissionRate}%</span>
                  </div>
                </div>
                {pending.comment && (
                  <div className="p-4 flex flex-col gap-1">
                    <span className="text-sm font-medium text-foreground">{t("myInfluencerDetail.contract.comment", "Комментарий")}</span>
                    <p className="text-xs text-muted-foreground leading-relaxed">{pending.comment}</p>
                    {pending.respondedAt && (
                      <span className="text-xs text-muted-foreground mt-1">
                        {new Date(pending.respondedAt).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* History section */}
        {historyItems.length > 0 && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-foreground">
                {t("myInfluencerDetail.contract.historyTitle", "История изменений")}
              </h3>
              <button type="button" className="text-xs font-medium text-[#009CDE] hover:underline">
                {t("myInfluencerDetail.contract.showAll", "Показать все")}
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {historyItems.map((item) => {
                const stCls = item.status === "Applied" || item.status === "Signed"
                  ? "bg-green-50 text-green-700 border-green-200"
                  : item.status === "Pending"
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : item.status === "Rejected"
                  ? "bg-red-50 text-red-700 border-red-200"
                  : "bg-blue-50 text-blue-700 border-blue-200";
                const stLabel = item.status === "Applied" ? "Принято"
                  : item.status === "Signed" ? "Согласовано"
                  : item.status === "Pending" ? "Ожидание"
                  : item.status === "Rejected" ? "Отклонено"
                  : "Обновлено";

                return (
                  <div key={item.id} className="rounded-xl border border-border p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="size-8 rounded-lg bg-[#1a1a1a] flex items-center justify-center shrink-0">
                          <span className="text-white font-bold text-xs">%</span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{typeLabel(item.type)}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(item.date).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })}
                          </p>
                        </div>
                      </div>
                      <span className={cn("rounded-full border px-2.5 py-0.5 text-xs font-semibold", stCls)}>
                        {stLabel}
                      </span>
                    </div>
                    {(item.before ?? item.after) && (
                      <div className="grid grid-cols-2 gap-3">
                        {item.before && (
                          <div className="rounded-lg border border-border p-3 flex flex-col gap-1.5">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Было</p>
                            {Object.entries(item.before).map(([k, v]) => (
                              <div key={k}>
                                <p className="text-[10px] text-muted-foreground">{k}</p>
                                <p className="text-xs font-semibold text-foreground">{v}</p>
                              </div>
                            ))}
                          </div>
                        )}
                        {item.after && (
                          <div className="rounded-lg border border-green-200 bg-green-50 p-3 flex flex-col gap-1.5">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Стало</p>
                            {Object.entries(item.after).map(([k, v]) => (
                              <div key={k}>
                                <p className="text-[10px] text-muted-foreground">{k}</p>
                                <p className="text-xs font-semibold text-foreground">{v}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                    {item.initiatorName && (
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5">
                          <div className="size-5 rounded-full bg-muted/60" />
                          <span className="text-xs text-muted-foreground">
                            {t("myInfluencerDetail.history.initiator", "Инициатор")}: {item.initiatorName}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Sticky bottom action bar */}
      <div className="shrink-0 border-t border-border bg-white px-8 py-4 flex items-center justify-between gap-4">
        <Button
          className="flex-1 bg-[#009CDE] text-white hover:bg-[#007ab8]"
          onClick={() => setModalOpen(true)}
          disabled={contract?.status === "PendingChange" && !isRejected}
        >
          {t("myInfluencerDetail.contract.changeBtn", "Изменить условия")}
        </Button>
        <p className="text-xs text-muted-foreground">
          {t("myInfluencerDetail.contract.requiresConsent", "Изменение условий требует согласования с инфлюенсером")}
        </p>
      </div>

      {modalOpen && (
        <ProposeChangeModal
          profileId={profileId}
          currentModel={currentModel}
          currentRate={commissionRate}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}

// ─── Propose Change Modal ─────────────────────────────────────────────────────

type CommissionModel = "Percentage" | "Fixed" | "FullToInfluencer";

function ProposeChangeModal({
  profileId,
  currentModel,
  currentRate,
  onClose,
}: {
  profileId: string;
  currentModel: string;
  currentRate: number;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const mutation = useProposeChangeMutation(profileId);

  const [model, setModel] = useState<CommissionModel>((currentModel as CommissionModel) ?? "Percentage");
  const [rate, setRate] = useState(String(currentRate));
  const [comment, setComment] = useState("");

  const models: { key: CommissionModel; label: string; desc: string }[] = [
    {
      key: "Percentage",
      label: t("myInfluencerDetail.modal.modelPercentage", "Процентная модель"),
      desc: t("myInfluencerDetail.modal.modelPercentageDesc", "Агентство получает процент от дохода"),
    },
    {
      key: "Fixed",
      label: t("myInfluencerDetail.modal.modelFixed", "Фиксированная модель"),
      desc: t("myInfluencerDetail.modal.modelFixedDesc", "Агентство получает фиксированную ставку"),
    },
    {
      key: "FullToInfluencer",
      label: t("myInfluencerDetail.modal.modelFull", "Весь доход инфлюенсеру"),
      desc: t("myInfluencerDetail.modal.modelFullDesc", "Инфлюенсер получает 100% дохода"),
    },
  ];

  const parsedRate = parseFloat(rate) || 0;
  const influencerRatePreview = model === "FullToInfluencer" ? 100 : Math.max(0, 100 - parsedRate);

  async function handleSubmit() {
    const req: ProposeContractChangeRequest = {
      model,
      commissionRate: parsedRate,
      comment: comment.trim() || undefined,
    };
    try {
      await mutation.mutateAsync(req);
      toast.success(t("myInfluencerDetail.modal.success", "Запрос на изменение условий отправлен"));
      onClose();
    } catch {
      toast.error(t("common.error", "Ошибка при отправке запроса"));
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        className="relative w-full max-w-lg rounded-2xl bg-white shadow-xl overflow-y-auto max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 flex flex-col gap-5">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              {t("myInfluencerDetail.modal.title", "Изменить условия")}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {t("myInfluencerDetail.modal.subtitle", "Выберите новую модель сотрудничества")}
            </p>
          </div>

          {/* Model selection */}
          <div className="flex flex-col gap-2">
            {models.map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => {
                  setModel(m.key);
                  if (m.key === "FullToInfluencer") setRate("0");
                }}
                className={cn(
                  "flex items-start gap-3 rounded-xl border p-4 text-left transition",
                  model === m.key
                    ? "border-[#009CDE] bg-[#009CDE]/5"
                    : "border-border hover:border-gray-300"
                )}
              >
                <div
                  className={cn(
                    "mt-0.5 size-4 rounded-full border-2 shrink-0 flex items-center justify-center",
                    model === m.key ? "border-[#009CDE]" : "border-gray-300"
                  )}
                >
                  {model === m.key && (
                    <div className="size-2 rounded-full bg-[#009CDE]" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{m.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{m.desc}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Rate input */}
          {model !== "FullToInfluencer" && (
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-foreground">
                {t("myInfluencerDetail.modal.agencyRate", "Ставка агентства (%)")}
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                className="h-10 rounded-lg border border-border px-3 text-sm outline-none focus:border-[#009CDE] focus:ring-1 focus:ring-[#009CDE]/20"
              />
            </div>
          )}

          {/* Comment */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground">
              {t("myInfluencerDetail.modal.comment", "Комментарий")}
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t("myInfluencerDetail.modal.commentPlaceholder", "Необязательно")}
              className="resize-none rounded-lg border border-border px-3 py-2.5 text-sm outline-none focus:border-[#009CDE] focus:ring-1 focus:ring-[#009CDE]/20"
            />
          </div>

          {/* Preview */}
          <div className="rounded-xl bg-muted/30 border border-border p-4 flex flex-col gap-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {t("myInfluencerDetail.modal.preview", "Предпросмотр")}
            </p>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {t("myInfluencerDetail.modal.influencerShare", "Доход инфлюенсера")}
              </span>
              <span className="font-semibold text-foreground">{influencerRatePreview}%</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {t("myInfluencerDetail.modal.agencySharePreview", "Доход агентства")}
              </span>
              <span className="font-semibold text-[#009CDE]">
                {model === "FullToInfluencer" ? 0 : parsedRate}%
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={onClose}>
              {t("common.cancel", "Отмена")}
            </Button>
            <Button
              className="bg-[#009CDE] text-white hover:bg-[#007ab8]"
              onClick={() => void handleSubmit()}
              disabled={mutation.isPending}
            >
              {mutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                t("myInfluencerDetail.modal.confirm", "Подтвердить")
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── History Tab ──────────────────────────────────────────────────────────────

const statusConfig: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  Applied: {
    label: "Применено",
    color: "text-green-700",
    bg: "bg-green-50",
    icon: <CheckCircle2 className="size-3.5" />,
  },
  Pending: {
    label: "Ожидание",
    color: "text-amber-700",
    bg: "bg-amber-50",
    icon: <Clock className="size-3.5" />,
  },
  Updated: {
    label: "Обновлено",
    color: "text-[#009CDE]",
    bg: "bg-[#009CDE]/10",
    icon: <TrendingUp className="size-3.5" />,
  },
  Rejected: {
    label: "Отклонено",
    color: "text-red-700",
    bg: "bg-red-50",
    icon: <XCircle className="size-3.5" />,
  },
  Signed: {
    label: "Подписано",
    color: "text-green-700",
    bg: "bg-green-50",
    icon: <FileText className="size-3.5" />,
  },
};

function HistoryTab({ profileId }: { profileId: string }) {
  const { t } = useTranslation();
  const historyQuery = useHistoryQuery(profileId);

  if (historyQuery.isPending) {
    return (
      <div className="flex items-center justify-center gap-2 p-16 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        {t("common.loading")}
      </div>
    );
  }

  const items: ContractHistoryItemDto[] = historyQuery.data ?? [];

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 p-16 text-center">
        <FileText className="size-8 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground">
          {t("myInfluencerDetail.history.empty", "История изменений пуста")}
        </p>
      </div>
    );
  }

  return (
    <div className="px-8 py-6 flex flex-col gap-4 max-w-2xl">
      <h2 className="text-base font-semibold text-foreground">
        {t("myInfluencerDetail.history.title", "История изменений")}
      </h2>
      <div className="flex flex-col gap-3">
        {items.map((item) => {
          const st = statusConfig[item.status] ?? {
            label: item.status,
            color: "text-muted-foreground",
            bg: "bg-muted/40",
            icon: null,
          };
          const date = new Date(item.date).toLocaleDateString("ru-RU", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          });

          return (
            <div key={item.id} className="rounded-xl border border-border p-4 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {typeLabel(item.type)}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold",
                        st.color,
                        st.bg
                      )}
                    >
                      {st.icon}
                      {st.label}
                    </span>
                  </div>
                  {item.initiatorName && (
                    <p className="text-xs text-muted-foreground">{item.initiatorName}</p>
                  )}
                </div>
                <span className="text-xs text-muted-foreground shrink-0">{date}</span>
              </div>

              {item.note && (
                <p className="text-xs text-muted-foreground italic">{item.note}</p>
              )}

              {(item.before ?? item.after ?? item.proposed) && (
                <div className="grid grid-cols-2 gap-3">
                  {item.before && (
                    <ChangeBlock
                      label={item.after ? "До" : "Условия"}
                      data={item.before}
                      variant="neutral"
                    />
                  )}
                  {item.after && (
                    <ChangeBlock label="После" data={item.after} variant="success" />
                  )}
                  {item.proposed && !item.after && (
                    <ChangeBlock label="Предложено" data={item.proposed} variant="warning" />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function typeLabel(type: string): string {
  const map: Record<string, string> = {
    ChangeApproved: "Изменение условий принято",
    ChangeRejected: "Изменение условий отклонено",
    ChangePending: "Запрос на изменение условий",
    PaymentUpdated: "Обновление условий оплаты",
    InitialSigning: "Подписание договора",
  };
  return map[type] ?? type;
}

function ChangeBlock({
  label,
  data,
  variant,
}: {
  label: string;
  data: Record<string, string>;
  variant: "neutral" | "success" | "warning";
}) {
  const variantCls = {
    neutral: "border-border bg-muted/20",
    success: "border-green-200 bg-green-50",
    warning: "border-amber-200 bg-amber-50",
  }[variant];

  return (
    <div className={cn("rounded-lg border p-3 flex flex-col gap-1.5", variantCls)}>
      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{label}</p>
      {Object.entries(data).map(([k, v]) => (
        <div key={k} className="flex flex-col">
          <span className="text-[10px] text-muted-foreground">{k}</span>
          <span className="text-xs font-medium text-foreground">{v}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Campaigns Tab ────────────────────────────────────────────────────────────

function CampaignsTab({ profileId }: { profileId: string }) {
  const { t } = useTranslation();
  const campaignsQuery = useCampaignsQuery(profileId);

  if (campaignsQuery.isPending) {
    return (
      <div className="flex items-center justify-center gap-2 p-16 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        {t("common.loading")}
      </div>
    );
  }

  const data: MyInfluencerCampaignsDto = campaignsQuery.data ?? {
    total: 0,
    active: 0,
    completed: 0,
    totalRevenue: 0,
    items: [],
  };

  return (
    <div className="px-8 py-6 flex flex-col gap-6">
      {/* Summary */}
      <div className="grid grid-cols-4 gap-4">
        <SummaryCard
          label={t("myInfluencerDetail.campaigns.total", "Всего кампаний")}
          value={String(data.total)}
        />
        <SummaryCard
          label={t("myInfluencerDetail.campaigns.active", "Активные")}
          value={String(data.active)}
          highlight
        />
        <SummaryCard
          label={t("myInfluencerDetail.campaigns.completed", "Завершённые")}
          value={String(data.completed)}
        />
        <SummaryCard
          label={t("myInfluencerDetail.campaigns.revenue", "Общий доход")}
          value={fmtMoney(data.totalRevenue)}
        />
      </div>

      {data.items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 p-16 text-center">
          <Briefcase className="size-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">
            {t("myInfluencerDetail.campaigns.empty", "Нет совместных кампаний")}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {data.items.map((c) => (
            <div key={c.campaignId} className="rounded-xl border border-border p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-full bg-muted/60 flex items-center justify-center text-sm font-bold text-muted-foreground shrink-0">
                    {(c.brandName ?? c.name)[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{c.name}</p>
                    {c.brandName && (
                      <p className="text-xs text-muted-foreground">{c.brandName}</p>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className={cn(
                    "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                    c.status === "Active" || c.status === "Published"
                      ? "bg-green-50 text-green-700"
                      : "bg-muted/60 text-muted-foreground"
                  )}>
                    {c.status}
                  </span>
                  {c.daysLeft > 0 && (
                    <span className="text-xs text-muted-foreground">
                      {t("myInfluencerDetail.campaigns.daysLeft", "{{n}} дн.", { n: c.daysLeft })}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3">
                <CampMetric label={t("myInfluencerDetail.campaigns.posts", "Публикаций")} value={String(c.postCount)} />
                <CampMetric label={t("myInfluencerDetail.campaigns.reach", "Охват")} value={fmt(c.reach)} />
                <CampMetric label={t("myInfluencerDetail.campaigns.engagement", "Вовлеченность")} value={`${c.engagement}%`} />
                <CampMetric label={t("myInfluencerDetail.campaigns.payment", "Оплата")} value={fmtMoney(c.payment)} highlight />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SummaryCard({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="rounded-xl border border-border p-4 flex flex-col gap-1">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={cn("text-xl font-bold", highlight ? "text-[#009CDE]" : "text-foreground")}>{value}</span>
    </div>
  );
}

function CampMetric({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={cn("text-sm font-semibold", highlight ? "text-[#009CDE]" : "text-foreground")}>{value}</span>
    </div>
  );
}

// ─── Analytics Tab ────────────────────────────────────────────────────────────

function AnalyticsTab() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center gap-3 p-20 text-center">
      <TrendingUp className="size-10 text-muted-foreground/30" />
      <p className="text-base font-semibold text-muted-foreground">
        {t("myInfluencerDetail.analytics.comingSoon", "Аналитика скоро будет доступна")}
      </p>
      <p className="text-sm text-muted-foreground/60">
        {t("myInfluencerDetail.analytics.desc", "Мы работаем над этим разделом")}
      </p>
    </div>
  );
}

