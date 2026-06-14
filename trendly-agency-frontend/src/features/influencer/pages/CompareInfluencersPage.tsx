import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Plus, Star, Users2, X } from "lucide-react";
import { toast } from "sonner";
import { EmptyState, LoadingState } from "@/shared/components/EmptyState";
import { PageLayout } from "@/shared/components/PageLayout";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { Button } from "@/shared/ui/Button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/Table";
import { Sheet, SheetContent } from "@/shared/ui/Sheet";
import { ROUTES } from "@/shared/constants";
import { formatUzsCurrency } from "@/shared/utils/currency";
import { InfluencerCard } from "@/features/influencer/components/InfluencerCard";
import { InfluencerDetailContent } from "@/features/influencer/pages/InfluencerDetailPage";
import {
  useInfluencerCompareQuery,
  useRecommendedInfluencersQuery,
} from "@/features/influencer/api/queries";
import type { InfluencerCompareDto } from "@/features/influencer/api/endpoints";
import { InfluencerSource } from "@/features/influencer/types";
import type { Influencer } from "@/features/influencer/types";
import { MAX_COMPARE_SLOTS, useCompareTray } from "@/features/influencer/state/compare-tray";

const COMPARE_ROWS = [
  { key: "engagement", i18n: "influencer.compare.engagement" },
  { key: "followers", i18n: "influencer.compare.followers" },
  { key: "priceForPost", i18n: "influencer.compare.priceForPost" },
  { key: "audienceGeo", i18n: "influencer.compare.audienceGeo" },
  { key: "rating", i18n: "influencer.compare.rating" },
  { key: "fasScore", i18n: "influencer.compare.fasScore" },
  { key: "categories", i18n: "influencer.compare.categories" },
] as const;

function toInfluencer(dto: InfluencerCompareDto): Influencer {
  return {
    id: dto.slug,
    slug: dto.slug,
    userId: dto.userId ?? null,
    influencerId: dto.influencerId ?? null,
    username: dto.username,
    name: dto.fullName ?? dto.username,
    email: `@${dto.username}`,
    avatarUrl: dto.avatarUrl,
    platforms: ["instagram"],
    price: Number(dto.averagePrice),
    engagement: Number(dto.engagementRate),
    outreach: 0,
    rating: 0,
    fasScore: 0,
    followers: Number(dto.followers),
    priceForPost: Number(dto.averagePrice),
    categories: dto.niches,
    source: dto.source ?? InfluencerSource.Registered,
  };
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

export function CompareInfluencersPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const tray = useCompareTray();
  const [openDetailSlug, setOpenDetailSlug] = useState<string | null>(null);

  const slugs = useMemo(() => tray.slots.map((s) => s.slug), [tray.slots]);

  const {
    data: comparedRaw = [],
    isLoading: loadingCompare,
    isError: compareFailed,
  } = useInfluencerCompareQuery(slugs);
  const { data: recommendedRaw = [], isLoading: loadingRecommended } =
    useRecommendedInfluencersQuery(8);

  useEffect(() => {
    if (compareFailed && slugs.length > 0) {
      toast.error(t("influencer.compare.loadFailed", "Couldn't load comparison data"));
    }
  }, [compareFailed, slugs.length, t]);

  const compared = comparedRaw.map(toInfluencer);
  const recommended = recommendedRaw.map(toInfluencer);

  function handleAdd(inf: Influencer) {
    const result = tray.add(inf);
    if (!result.ok) {
      if (result.reason === "full") {
        toast.error(t("influencer.compareTray.fullToast", { count: MAX_COMPARE_SLOTS }));
      } else if (result.reason === "duplicate") {
        toast.info(t("influencer.compareTray.alreadyAddedToast"));
      }
    }
  }

  function renderCell(key: (typeof COMPARE_ROWS)[number]["key"], inf: Influencer) {
    switch (key) {
      case "engagement":
        return inf.engagement > 0 ? `${(inf.engagement * 100).toFixed(2)}%` : "-";
      case "followers":
        return inf.followers.toLocaleString();
      case "priceForPost":
        return formatUzsCurrency(inf.priceForPost);
      case "audienceGeo":
        return "-";
      case "rating":
        return (
          <div className="flex items-center gap-1">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            {inf.rating}
          </div>
        );
      case "fasScore":
        return String(inf.fasScore);
      case "categories":
        return (
          <div className="flex flex-wrap gap-1">
            {(inf.categories ?? []).length === 0
              ? "-"
              : inf.categories!.map((c) => (
                  <span
                    key={c}
                    className="bg-background border-border rounded-md border px-2 py-0.5 text-xs font-medium"
                  >
                    {c}
                  </span>
                ))}
          </div>
        );
      default:
        return "-";
    }
  }

  return (
    <PageLayout
      title={t("influencer.compareTitle")}
      breadcrumbs={[
        { title: t("sidebar.campaigns"), href: ROUTES.MyCampaigns },
        { title: t("sidebar.searchInfluencers"), href: ROUTES.SearchInfluencers },
        { title: t("influencer.compareCrumb") },
      ]}
    >
      <div className="flex flex-col gap-8">
        {loadingCompare ? (
          <LoadingState size="section" />
        ) : compared.length === 0 ? (
          <EmptyState
            icon={Users2}
            title={t("influencer.compareEmptyTitle")}
            description={t("influencer.compareEmptyDesc")}
            size="section"
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(ROUTES.SearchInfluencers)}
              >
                {t("sidebar.searchInfluencers")}
              </Button>
            }
          />
        ) : (
          <div className="border-border overflow-hidden rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-foreground w-[180px] bg-white text-sm font-semibold">
                    {t("influencer.influencer")}
                  </TableHead>
                  {Array.from({ length: MAX_COMPARE_SLOTS }).map((_, idx) => {
                    const inf = compared[idx];
                    if (!inf) {
                      return (
                        <TableHead key={`empty-${idx}`} className="bg-white">
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                            onClick={() => navigate(ROUTES.SearchInfluencers)}
                          >
                            <Plus className="size-4" />
                            {t("influencer.addInfluencer")}
                          </Button>
                        </TableHead>
                      );
                    }
                    return (
                      <TableHead key={inf.slug} className="group relative bg-white">
                        <button
                          type="button"
                          onClick={() => setOpenDetailSlug(inf.slug)}
                          className="flex w-full items-center gap-2 py-1 text-left group-hover:invisible"
                        >
                          <Avatar className="size-8 shrink-0">
                            <AvatarImage src={inf.avatarUrl} alt={inf.name} />
                            <AvatarFallback className="text-xs">
                              {initialsOf(inf.name)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-foreground truncate text-sm font-semibold">
                            {inf.name}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            tray.remove(inf.slug);
                          }}
                          aria-label={t("common.remove")}
                          className="text-destructive absolute inset-0 hidden items-center gap-1.5 px-4 text-sm font-semibold group-hover:flex"
                        >
                          <X className="size-4" />
                          {t("common.remove")}
                        </button>
                      </TableHead>
                    );
                  })}
                </TableRow>
              </TableHeader>
              <TableBody>
                {COMPARE_ROWS.map((row) => (
                  <TableRow key={row.key}>
                    <TableCell className="text-muted-foreground text-sm font-medium">
                      {t(row.i18n)}
                    </TableCell>
                    {Array.from({ length: MAX_COMPARE_SLOTS }).map((_, idx) => {
                      const inf = compared[idx];
                      return (
                        <TableCell
                          key={inf?.slug ?? `empty-${idx}`}
                          className="text-foreground text-sm"
                        >
                          {inf ? renderCell(row.key, inf) : "-"}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        <div className="flex flex-col gap-4">
          <h2 className="text-foreground text-xl font-bold">{t("influencer.youMightLike")}</h2>
          {loadingRecommended ? (
            <LoadingState size="inline" />
          ) : recommended.length === 0 ? (
            <EmptyState title={t("influencer.noRecommendations")} size="inline" />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {recommended.map((inf) => {
                const alreadyAdded = tray.has(inf.slug);
                return (
                  <InfluencerCard
                    key={inf.slug}
                    influencer={inf}
                    actionLabel={alreadyAdded ? t("influencer.added") : t("influencer.add")}
                    onAction={() => !alreadyAdded && handleAdd(inf)}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Sheet
        open={openDetailSlug !== null}
        onOpenChange={(open) => !open && setOpenDetailSlug(null)}
      >
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-2xl">
          {openDetailSlug && <InfluencerDetailContent slug={openDetailSlug} compact />}
        </SheetContent>
      </Sheet>
    </PageLayout>
  );
}
