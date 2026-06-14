import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Search, X } from "lucide-react";
import { campaignApi, type CampaignDto } from "@/shared/api/backend";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { EmptyState, LoadingState } from "@/shared/components/EmptyState";
import { discoverCampaignDetailUrl } from "@/shared/constants/routes";
import { formatUzsCurrency, formatDateShort } from "@/shared/utils";
import { normalizeUiLocale } from "@/shared/utils/locale";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/DropdownMenu";
import { ChevronDown } from "lucide-react";

const DISCOVER_KEY = ["campaigns", "discover", "public"] as const;

const PLATFORM_OPTIONS = ["Instagram", "TikTok", "YouTube"];
const CATEGORY_OPTIONS = ["Красота", "Мода", "Спорт", "Технологии", "Еда", "Путешествия"];

function CampaignDiscoverCard({ campaign, locale }: { campaign: CampaignDto; locale: string }) {
  const { t } = useTranslation();

  const period =
    campaign.startAt && campaign.endAt
      ? `${formatDateShort(campaign.startAt, locale)} – ${formatDateShort(campaign.endAt, locale)}`
      : campaign.startAt
        ? formatDateShort(campaign.startAt, locale)
        : null;

  const modelLabel = campaign.campaignModel ?? null;
  const contentTags = (campaign.contentTypes ?? []).slice(0, 2);

  return (
    <div className="border-border flex flex-col rounded-xl border bg-white p-4 transition-shadow hover:shadow-sm">
      <div className="mb-3 flex flex-col gap-1">
        <p className="text-foreground line-clamp-2 text-sm font-semibold leading-snug">
          {campaign.name ?? t("campaign.untitledCampaign")}
        </p>
        {campaign.brandName && (
          <p className="text-muted-foreground truncate text-xs">{campaign.brandName}</p>
        )}
      </div>

      {(modelLabel || contentTags.length > 0) && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {modelLabel && (
            <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
              {modelLabel}
            </span>
          )}
          {contentTags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center rounded-full bg-purple-50 px-2 py-0.5 text-[11px] font-medium text-purple-700"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="mb-4 flex flex-col gap-1.5">
        {campaign.budget != null && (
          <div className="flex items-baseline gap-1">
            <span className="text-foreground text-sm font-bold">
              {formatUzsCurrency(campaign.budget)}
            </span>
            <span className="text-muted-foreground text-xs">{t("discover.budget", "Budget")}</span>
          </div>
        )}
        {period && (
          <div className="flex items-baseline gap-1">
            <span className="text-foreground text-sm">{period}</span>
            <span className="text-muted-foreground text-xs">{t("discover.period", "Period")}</span>
          </div>
        )}
      </div>

      <Button asChild variant="outline" size="sm" className="w-full">
        <Link to={discoverCampaignDetailUrl(campaign.id)}>{t("common.open", "Open")}</Link>
      </Button>
    </div>
  );
}

export function DiscoverCampaignsPage() {
  const { t, i18n } = useTranslation();
  const locale = normalizeUiLocale(i18n.resolvedLanguage ?? i18n.language);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [platform, setPlatform] = useState<string | null>(null);
  const [budgetMax, setBudgetMax] = useState("");

  const { data, isLoading, isError } = useQuery({
    queryKey: DISCOVER_KEY,
    queryFn: () => campaignApi.discover({ pageSize: 100 }),
    staleTime: 60_000,
  });

  const filtered = useMemo(() => {
    if (!data) return [];
    let items = data.items;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter((c) => (c.name ?? "").toLowerCase().includes(q));
    }
    if (platform) {
      items = items.filter((c) => c.platforms.some((p) => p.toLowerCase() === platform.toLowerCase()));
    }
    if (budgetMax) {
      const max = Number(budgetMax);
      if (!isNaN(max) && max > 0) {
        items = items.filter((c) => c.budget != null && c.budget <= max);
      }
    }
    return items;
  }, [data, search, platform, budgetMax]);

  const hasActiveFilters = Boolean(search || category || platform || budgetMax);

  function resetFilters() {
    setSearch("");
    setCategory(null);
    setPlatform(null);
    setBudgetMax("");
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-foreground text-2xl font-bold">
          {t("discover.campaignsTitle", "Маркетплейс кампаний")}
        </h1>
        <p className="text-muted-foreground text-sm">
          {t(
            "discover.campaignsSubtitle",
            "Ищите кампании брендов и подавайте заявки от имени инфлюенсеров агентства."
          )}
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px]">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            className="pl-9"
            placeholder={t("discover.searchPlaceholder", "Campaign name")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1.5">
              {category ?? t("discover.filterCategory", "Категория")}
              <ChevronDown className="size-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {CATEGORY_OPTIONS.map((c) => (
              <DropdownMenuItem key={c} onClick={() => setCategory(category === c ? null : c)}>
                {c}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1.5">
              {platform ?? t("discover.filterPlatform", "Платформа")}
              <ChevronDown className="size-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {PLATFORM_OPTIONS.map((p) => (
              <DropdownMenuItem key={p} onClick={() => setPlatform(platform === p ? null : p)}>
                {p}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1.5">
              {t("discover.filterDeadline", "Сроки")}
              <ChevronDown className="size-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-[200px] p-2">
            <p className="text-muted-foreground px-2 py-1 text-xs">{t("discover.deadlineComingSoon", "Фильтр по срокам — скоро")}</p>
          </DropdownMenuContent>
        </DropdownMenu>

        <Input
          type="number"
          min={0}
          className="w-[140px]"
          placeholder={t("discover.filterBudgetMax", "Бюджет до")}
          value={budgetMax}
          onChange={(e) => setBudgetMax(e.target.value)}
        />

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" className="gap-1" onClick={resetFilters}>
            <X className="size-3.5" />
            {t("discover.resetFilters", "Сбросить фильтры")}
          </Button>
        )}

        {!hasActiveFilters && (
          <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={resetFilters} disabled>
            {t("discover.resetFilters", "Сбросить фильтры")}
          </Button>
        )}
      </div>

      {isLoading ? <LoadingState /> : null}
      {isError ? <EmptyState icon={Search} title={t("common.somethingWentWrong")} /> : null}

      {!isLoading && !isError && data ? (
        filtered.length === 0 ? (
          <EmptyState icon={Search} title={t("discover.noCampaigns", "Кампаний не найдено")} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((c) => (
              <CampaignDiscoverCard key={c.id} campaign={c} locale={locale} />
            ))}
          </div>
        )
      ) : null}
    </div>
  );
}
