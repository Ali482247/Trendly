import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Check } from "lucide-react";
import { useDiscoverCampaignQuery } from "@/features/campaign/api/campaign-queries";
import { Button } from "@/shared/ui/Button";
import { LoadingState, EmptyState } from "@/shared/components/EmptyState";
import { PlatformIcon } from "@/shared/components/PlatformIcon";
import { formatUzsCurrency } from "@/shared/utils/currency";
import { useCurrentUserQuery } from "@/shared/hooks/useCurrentUser";
import {
  useFoldersQuery,
  useFolderItemsQuery,
} from "@/features/influencer/api/folders";
import { useBrandCollaboratorsQuery } from "@/features/influencer/api/collaborators";
import { summaryToInfluencer } from "@/features/influencer/api/endpoints";
import type { Influencer } from "@/features/influencer/types";
import type { InfluencerFolderItemDto } from "@/shared/api/backend";
import { InfluencerSelectionDialog } from "@/features/campaign/components/InfluencerSelectionDialog";
import type { FolderRef } from "@/features/campaign/components/InfluencerSelectionDialog";
import { ROUTES } from "@/shared/constants";

function StatCard({ label, value, icon }: { label: string; value: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="border-border flex flex-col gap-1 rounded-lg border bg-white p-4">
      <span className="text-muted-foreground text-xs">{label}</span>
      <div className="text-foreground flex items-center gap-2 text-base font-bold">
        {icon}
        {value}
      </div>
    </div>
  );
}

export function DiscoverCampaignDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [applyOpen, setApplyOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  const { data: campaign, isLoading, isError } = useDiscoverCampaignQuery(id ?? "");
  const currentUser = useCurrentUserQuery();
  const brandId = currentUser.data?.brandMemberships?.[0]?.brandProfileId ?? null;

  const foldersQuery = useFoldersQuery(brandId);
  const itemsQuery = useFolderItemsQuery(brandId, null);
  const collaboratorsQuery = useBrandCollaboratorsQuery(Boolean(brandId));

  const folderItems = (itemsQuery.data ?? []) as InfluencerFolderItemDto[];
  const collaborators = collaboratorsQuery.data ?? [];
  const folders = (foldersQuery.data ?? []) as { id: string; name: string }[];

  const allInfluencers = useMemo<Influencer[]>(() => {
    const byId = new Map<string, Influencer>();
    for (const c of collaborators) byId.set(c.influencerProfileId, c.influencer);
    for (const it of folderItems) {
      if (!byId.has(it.influencerProfileId))
        byId.set(it.influencerProfileId, summaryToInfluencer(it.influencer));
    }
    return Array.from(byId.values());
  }, [collaborators, folderItems]);

  const folderRefs: FolderRef[] = folders.map((f) => ({ id: f.id, name: f.name }));
  const folderItemsForDialog = folderItems.map((fi) => ({
    influencerProfileId: fi.influencerProfileId,
    folderId: fi.folderId,
  }));

  if (!id) return null;

  if (isLoading) {
    return (
      <div className="p-6">
        <LoadingState />
      </div>
    );
  }

  if (isError || !campaign) {
    return (
      <div className="p-6">
        <EmptyState title={t("common.somethingWentWrong")} />
      </div>
    );
  }

  const shortId = campaign.id.slice(0, 8).toUpperCase();
  const locale = i18n.resolvedLanguage ?? i18n.language;

  const startDate = campaign.startAt
    ? new Date(campaign.startAt).toLocaleDateString(locale, { day: "2-digit", month: "2-digit", year: "numeric" })
    : null;

  const applyButtons = (
    <div className="flex items-center gap-3">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setSaved((v) => !v)}
        className={saved ? "border-[#009CDE] text-[#009CDE]" : ""}
      >
        {saved ? t("discoverCampaign.saved", "Сохранено") : t("discoverCampaign.save", "Сохранить")}
      </Button>
      <Button
        size="sm"
        className="bg-[#009CDE] hover:bg-[#0089c5] text-white font-semibold"
        onClick={() => setApplyOpen(true)}
      >
        {t("discoverCampaign.apply.title", "Подать заявку")}
      </Button>
    </div>
  );

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(ROUTES.DiscoverCampaigns)}
          className="text-muted-foreground hover:text-foreground flex items-center gap-1.5 text-sm transition-colors"
        >
          <ArrowLeft className="size-4" />
          {t("common.back", "Back")}
        </button>
        {applyButtons}
      </div>

      <div>
        <h1 className="text-foreground text-2xl font-bold">{campaign.name ?? t("campaign.untitledCampaign")}</h1>
        <div className="text-muted-foreground mt-1 flex items-center gap-4 text-sm">
          {campaign.brandName && (
            <span>
              {t("discoverCampaign.brand", "Brand:")} <span className="text-foreground">{campaign.brandName}</span>
            </span>
          )}
          <span>
            {t("discoverCampaign.campaignId", "Campaign ID:")} <span className="text-foreground font-mono">#{shortId}</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard label={t("discoverCampaign.category", "Категория")} value={campaign.goal ?? "-"} />
        <StatCard
          label={t("discoverCampaign.budget", "Бюджет")}
          value={campaign.budget ? formatUzsCurrency(campaign.budget) : "-"}
        />
        <StatCard label={t("discoverCampaign.period", "Сроки")} value={startDate ?? "-"} />
        <StatCard label={t("discoverCampaign.model", "Модель")} value={campaign.campaignModel ?? "-"} />
        <StatCard
          label={t("discoverCampaign.platforms", "Платформы")}
          value={
            campaign.platforms.length > 0 ? (
              <div className="flex items-center gap-1.5">
                {campaign.platforms.map((p) => (
                  <PlatformIcon key={p} platform={p.toLowerCase()} />
                ))}
              </div>
            ) : (
              "-"
            )
          }
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-5">
          {campaign.description && (
            <section className="border-border rounded-lg border bg-white p-5">
              <h3 className="text-foreground mb-3 text-base font-semibold">
                {t("discoverCampaign.description", "Описание кампании")}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{campaign.description}</p>
            </section>
          )}

          <section className="border-border rounded-lg border bg-white p-5">
            <h3 className="text-foreground mb-3 text-base font-semibold">
              {t("discoverCampaign.requirements", "Требования к инфлюенсеру")}
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="border-border rounded-lg border p-3">
                <p className="text-muted-foreground mb-1 text-xs">{t("discoverCampaign.reach", "Охват")}</p>
                <p className="text-foreground text-sm font-medium">
                  {campaign.searchEngagementRate
                    ? `ER ≥ ${(Number(campaign.searchEngagementRate) * 100).toFixed(1)}%`
                    : t("discoverCampaign.noRequirement", "Нет требований")}
                </p>
              </div>
              <div className="border-border rounded-lg border p-3">
                <p className="text-muted-foreground mb-1 text-xs">Engagement</p>
                <p className="text-foreground text-sm font-medium">
                  {campaign.searchEngagementRate
                    ? `≥ ${(Number(campaign.searchEngagementRate) * 100).toFixed(1)}%`
                    : "-"}
                </p>
              </div>
              <div className="border-border rounded-lg border p-3">
                <p className="text-muted-foreground mb-1 text-xs">{t("discoverCampaign.geography", "География")}</p>
                <p className="text-foreground text-sm font-medium">
                  {[campaign.searchCountry, ...(campaign.searchRegions ?? [])].filter(Boolean).join(", ") || "-"}
                </p>
              </div>
              <div className="border-border rounded-lg border p-3">
                <p className="text-muted-foreground mb-1 text-xs">{t("discoverCampaign.audience", "Аудитория")}</p>
                <p className="text-foreground text-sm font-medium">
                  {campaign.searchGender ?? "-"}
                </p>
              </div>
            </div>
          </section>

          {campaign.contentTypes && campaign.contentTypes.length > 0 && (
            <section className="border-border rounded-lg border bg-white p-5">
              <h3 className="text-foreground mb-3 text-base font-semibold">
                {t("discoverCampaign.formatContent", "Формат и контент")}
              </h3>
              <div className="flex flex-col gap-3">
                {campaign.contentTypes.map((ct, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {campaign.platforms[0] && <PlatformIcon platform={campaign.platforms[0].toLowerCase()} />}
                      <span className="text-foreground text-sm">{ct}</span>
                    </div>
                    <span className="text-muted-foreground text-sm font-medium">4x</span>
                  </div>
                ))}
              </div>
              {campaign.keyTalkingPoints && campaign.keyTalkingPoints.length > 0 && (
                <>
                  <h4 className="text-foreground mt-4 mb-2 text-sm font-semibold">
                    {t("discoverCampaign.mandatoryElements", "Обязательные элементы")}
                  </h4>
                  <div className="flex flex-col gap-1.5">
                    {campaign.keyTalkingPoints.map((point, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <Check className="size-4 text-[#009CDE] shrink-0" />
                        <span className="text-foreground">{point}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </section>
          )}

          {campaign.additionalInstructions && (
            <section className="border-border rounded-lg border bg-white p-5">
              <h3 className="text-foreground mb-2 text-base font-semibold">
                {t("discoverCampaign.additionalTerms", "Дополнительные условия")}
              </h3>
              <p className="text-muted-foreground text-sm font-medium">
                {t("discoverCampaign.contentApproval", "Согласование контент")}
              </p>
              <p className="text-muted-foreground mt-1 text-sm">{campaign.additionalInstructions}</p>
            </section>
          )}
        </div>

        <aside className="flex flex-col gap-4">
          <div className="border-border rounded-lg border bg-white p-5">
            <h3 className="text-foreground mb-3 text-base font-semibold">
              {t("discoverCampaign.paymentTerms", "Условия оплаты")}
            </h3>
            <div className="flex flex-col gap-3">
              {campaign.budget && (
                <div className="bg-muted/50 rounded-lg p-3">
                  <p className="text-foreground text-lg font-bold">{formatUzsCurrency(campaign.budget)}</p>
                  <p className="text-muted-foreground text-xs">
                    {campaign.paymentAfterPublication
                      ? t("discoverCampaign.afterPublication", "После публикации контента")
                      : t("discoverCampaign.fixedPayment", "Фиксированная оплата")}
                  </p>
                </div>
              )}
              {campaign.bid && (
                <div className="bg-muted/50 rounded-lg p-3">
                  <p className="text-foreground text-lg font-bold">{Number(campaign.bid)}%</p>
                  <p className="text-muted-foreground text-xs">
                    {t("discoverCampaign.fromSales", "От продаж по промокоду")}
                  </p>
                </div>
              )}
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {t("discoverCampaign.paymentDeadline", "Срок оплаты (рабочие дни)")}
                </span>
                <span className="text-foreground font-medium">10</span>
              </div>
            </div>
          </div>

          {campaign.keyTalkingPoints && campaign.keyTalkingPoints.length > 0 && (
            <div className="border-border rounded-lg border bg-white p-5">
              <h3 className="text-foreground mb-3 text-base font-semibold">
                {t("discoverCampaign.brandProvides", "Что предоставляет бренд")}
              </h3>
              <div className="flex flex-col gap-2">
                {campaign.keyTalkingPoints.map((item, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm">
                    <Check className="text-[#009CDE] mt-0.5 size-4 shrink-0" />
                    <span className="text-foreground">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {campaign.brandName && (
            <div className="border-border rounded-lg border bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <p className="text-foreground text-sm font-semibold">{campaign.brandName}</p>
                  <p className="text-muted-foreground text-xs">{t("discoverCampaign.brand", "Brand")}</p>
                </div>
                <div className="bg-muted size-9 rounded-full" />
              </div>
            </div>
          )}
        </aside>
      </div>

      <div className="border-border sticky bottom-0 rounded-xl border bg-white px-5 py-3 shadow-md">
        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <p className="text-foreground text-sm font-medium">
              {t("discoverCampaign.applyBanner", "Вы можете подать заявку от имени подключенных инфлюенсеров агентства")}
            </p>
            <p className="text-muted-foreground text-xs">
              {t("discoverCampaign.applyBannerSub", "Доступно для ваших подключенных инфлюенсеров")}
            </p>
          </div>
          {applyButtons}
        </div>
      </div>

      {campaign && (
        <InfluencerSelectionDialog
          open={applyOpen}
          onOpenChange={setApplyOpen}
          campaign={campaign}
          influencers={allInfluencers}
          folders={folderRefs}
          folderItems={folderItemsForDialog}
        />
      )}
    </div>
  );
}
