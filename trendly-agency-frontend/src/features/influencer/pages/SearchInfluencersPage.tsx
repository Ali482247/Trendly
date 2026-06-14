import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Sparkles,
  Search,
  SlidersHorizontal,
  FilterX,
  SearchX,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { PageLayout } from "@/shared/components/PageLayout";
import { EmptyState, LoadingState } from "@/shared/components/EmptyState";
import { Input } from "@/shared/ui/Input";
import { Button } from "@/shared/ui/Button";
import { Drawer, DrawerContent, DrawerTrigger } from "@/shared/ui/Drawer";
import { ROUTES } from "@/shared/constants";
import { InfluencerCard } from "@/features/influencer/components/InfluencerCard";
import { InfluencerFilters } from "@/features/influencer/components/InfluencerFilters";
import {
  useInfluencerSearchQuery,
  usePopularInfluencersQuery,
  useRecentInfluencersQuery,
} from "@/features/influencer/api/queries";
import type { InfluencerSearchFilters } from "@/features/influencer/api/endpoints";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { MAX_COMPARE_SLOTS, useCompareTray } from "@/features/influencer/state/compare-tray";
import { CompareTray } from "@/features/influencer/components/CompareTray";
import type { Influencer } from "@/features/influencer/types";

const EMPTY_FILTERS: InfluencerSearchFilters = {};

function countActiveFilters(f: InfluencerSearchFilters): number {
  let n = 0;
  if (f.countryCity) n++;
  if (f.minAge != null || f.maxAge != null) n++;
  if (f.gender) n++;
  if (f.niches && f.niches.length > 0) n++;
  if (f.categories && f.categories.length > 0) n++;
  if (f.socialNetworks && f.socialNetworks.length > 0) n++;
  if (f.segment) n++;
  if (f.minFollowers != null || f.maxFollowers != null) n++;
  if (f.minEr != null || f.maxEr != null) n++;
  if (f.minPrice != null || f.maxPrice != null) n++;
  return n;
}

export function SearchInfluencersPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<InfluencerSearchFilters>(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<InfluencerSearchFilters>(EMPTY_FILTERS);
  const tray = useCompareTray();

  const debouncedSearch = useDebouncedValue(search, 400);
  const activeCount = countActiveFilters(appliedFilters);
  const hasFilters = activeCount > 0;
  const hasSearch = debouncedSearch.length >= 2;
  const enabled = hasSearch || hasFilters;

  const {
    data: influencers = [],
    isLoading,
    isError: searchFailed,
  } = useInfluencerSearchQuery(
    { ...appliedFilters, searchText: debouncedSearch || undefined },
    enabled
  );

  function handleToggleSelect(influencer: Influencer) {
    if (tray.has(influencer.slug)) {
      tray.remove(influencer.slug);
      return;
    }
    const result = tray.add(influencer);
    if (!result.ok) {
      if (result.reason === "full") {
        toast.error(t("influencer.compareTray.fullToast", { count: MAX_COMPARE_SLOTS }));
      } else if (result.reason === "duplicate") {
        toast.info(t("influencer.compareTray.alreadyAddedToast"));
      }
    }
  }

  function resetFilters() {
    setFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
  }

  const showEmptyPrompt = !enabled;
  const showSearchError = enabled && !isLoading && searchFailed;
  const showNoResults = enabled && !isLoading && !searchFailed && influencers.length === 0;

  const badgeCount = useMemo(() => activeCount, [activeCount]);

  const popularQuery = usePopularInfluencersQuery(8);
  const recentQuery = useRecentInfluencersQuery(8);

  return (
    <PageLayout
      title={t("influencer.searchTitle")}
      subtitle={t("influencer.searchSubtitle")}
      breadcrumbs={[
        { title: t("sidebar.influencers"), href: ROUTES.MyInfluencers },
        { title: t("sidebar.searchInfluencers") },
      ]}
    >
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
              <Input
                placeholder={t("myInfluencers.searchPlaceholder", "Name / @Nickname")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border-border h-9 w-[240px] pl-9 text-sm"
              />
            </div>
            <Drawer direction="right">
              <DrawerTrigger asChild>
                <Button variant="outline" size="sm" className="relative gap-2">
                  <SlidersHorizontal className="size-4" />
                  {t("influencer.filters")}
                  {badgeCount > 0 && (
                    <span className="bg-primary flex size-5 items-center justify-center rounded-full text-[10px] font-bold text-white">
                      {badgeCount}
                    </span>
                  )}
                </Button>
              </DrawerTrigger>
              <DrawerContent className="h-full w-full sm:max-w-md">
                <InfluencerFilters
                  value={filters}
                  onChange={setFilters}
                  onApply={() => setAppliedFilters(filters)}
                  onClear={resetFilters}
                />
              </DrawerContent>
            </Drawer>
            {badgeCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={resetFilters}
                className="border-input text-muted-foreground hover:text-foreground hover:bg-muted/50 gap-1.5 bg-white"
              >
                <FilterX className="size-4" />
                {t("influencer.resetFilters")}
              </Button>
            )}
          </div>
        </div>

        {isLoading && <LoadingState />}

        {showEmptyPrompt && (
          <BrowseShelves
            popular={popularQuery.data ?? []}
            recent={recentQuery.data ?? []}
            isLoading={popularQuery.isPending || recentQuery.isPending}
            onToggleSelect={handleToggleSelect}
            isSelected={(inf) => tray.has(inf.slug)}
          />
        )}

        {showSearchError && (
          <EmptyState
            icon={AlertCircle}
            title={t("influencer.searchFailedTitle", "Search failed")}
            description={t(
              "influencer.searchFailedDescription",
              "We couldn't load results. Please try again in a moment."
            )}
          />
        )}

        {showNoResults && (
          <EmptyState
            icon={SearchX}
            title={t("influencer.noResults")}
            description={t("influencer.tryDifferentSearch")}
          />
        )}

        {!isLoading && influencers.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {influencers.map((inf) => (
              <InfluencerCard
                key={inf.slug}
                influencer={inf}
                selectable
                selected={tray.has(inf.slug)}
                onToggleSelect={() => handleToggleSelect(inf)}
              />
            ))}
          </div>
        )}
      </div>
      <CompareTray />
    </PageLayout>
  );
}

interface BrowseShelvesProps {
  popular: Influencer[];
  recent: Influencer[];
  isLoading: boolean;
  onToggleSelect: (inf: Influencer) => void;
  isSelected: (inf: Influencer) => boolean;
}

function BrowseShelves({
  popular,
  recent,
  isLoading,
  onToggleSelect,
  isSelected,
}: BrowseShelvesProps) {
  const { t } = useTranslation();

  if (isLoading) return <LoadingState />;

  const hasAny = popular.length > 0 || recent.length > 0;
  if (!hasAny) {
    return (
      <EmptyState
        icon={Search}
        title={t("influencer.searchPrompt")}
        description={t("influencer.searchPromptDesc")}
      />
    );
  }

  return (
    <div className="flex flex-col gap-10">
      {recent.length > 0 ? (
        <Shelf
          icon={Sparkles}
          title={t("influencer.shelves.newOnTrendly")}
          subtitle={t("influencer.shelves.newOnTrendlyDesc")}
          influencers={recent}
          onToggleSelect={onToggleSelect}
          isSelected={isSelected}
        />
      ) : null}
      {popular.length > 0 ? (
        <Shelf
          icon={TrendingUp}
          title={t("influencer.shelves.popular")}
          subtitle={t("influencer.shelves.popularDesc")}
          influencers={popular}
          onToggleSelect={onToggleSelect}
          isSelected={isSelected}
        />
      ) : null}
    </div>
  );
}

interface ShelfProps {
  icon: typeof Sparkles;
  title: string;
  subtitle: string;
  influencers: Influencer[];
  onToggleSelect: (inf: Influencer) => void;
  isSelected: (inf: Influencer) => boolean;
}

function Shelf({
  // eslint-disable-next-line @typescript-eslint/naming-convention -- React component prop rendered as JSX tag requires PascalCase
  icon: Icon,
  title,
  subtitle,
  influencers,
  onToggleSelect,
  isSelected,
}: ShelfProps) {
  return (
    <section className="flex flex-col gap-4">
      <header className="flex items-center gap-3">
        <div className="bg-primary/10 text-primary flex size-9 items-center justify-center rounded-lg">
          <Icon className="size-4" />
        </div>
        <div className="flex flex-col">
          <h2 className="text-foreground text-lg font-semibold">{title}</h2>
          <p className="text-muted-foreground text-sm">{subtitle}</p>
        </div>
      </header>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {influencers.map((inf) => (
          <InfluencerCard
            key={inf.slug}
            influencer={inf}
            selectable
            selected={isSelected(inf)}
            onToggleSelect={() => onToggleSelect(inf)}
          />
        ))}
      </div>
    </section>
  );
}
