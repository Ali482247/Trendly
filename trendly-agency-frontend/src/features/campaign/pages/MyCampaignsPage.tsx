import { Search, ListFilter, Megaphone } from "lucide-react";
import { Button } from "@/shared/ui/Button";
import { CampaignCard } from "@/features/campaign/components/CampaignCard";
import { PageLayout } from "@/shared/components/PageLayout";
import { EmptyState, LoadingState } from "@/shared/components/EmptyState";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useMyCampaignsQuery } from "@/features/campaign/api/campaign-queries";
import type { Campaign, CampaignCardData } from "@/features/campaign/types";
import { formatUzsCurrency, formatDateShort } from "@/shared/utils";
import { normalizeUiLocale } from "@/shared/utils/locale";

function campaignToCardData(campaign: Campaign, locale: string): CampaignCardData {
  return {
    id: campaign.campaignId ?? "",
    name: campaign.campaignName ?? "Untitled campaign",
    startDate: formatDateShort(campaign.postingDate, locale),
    budget: formatUzsCurrency(campaign.totalBudget),
    periodStart: formatDateShort(campaign.postingDate, locale),
    periodEnd: formatDateShort(campaign.draftDueDate, locale),
  };
}

export function MyCampaignsPage() {
  const { t, i18n } = useTranslation();
  const { data: campaigns, isLoading, isError } = useMyCampaignsQuery();

  useEffect(() => {
    if (isError) toast.error(t("campaign.loadError"));
  }, [isError, t]);

  const currentLocale = normalizeUiLocale(i18n.resolvedLanguage ?? i18n.language);
  const cardDataList: CampaignCardData[] = (campaigns ?? []).map((c) =>
    campaignToCardData(c, currentLocale)
  );
  const isEmpty = cardDataList.length === 0;

  return (
    <PageLayout
      breadcrumbs={[{ title: t("nav.campaigns") }, { title: t("sidebar.myCampaigns") }]}
      title={t("campaign.myCampaignsTitle")}
      subtitle={t("campaign.myCampaignsDesc")}
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center gap-3">
            <div className="border-input focus-within:border-primary focus-within:ring-primary flex h-10 w-full max-w-[320px] items-center gap-2 rounded-lg border bg-white px-3.5 shadow-sm focus-within:ring-1">
              <Search className="text-muted-foreground size-4 shrink-0" strokeWidth={2} />
              <input
                type="search"
                placeholder={t("campaign.searchPlaceholder")}
                className="text-foreground placeholder:text-muted-foreground h-full w-full flex-1 border-none bg-transparent text-sm outline-none"
                aria-label={t("campaign.searchAriaLabel")}
              />
            </div>
            <Button
              variant="outline"
              disabled
              className="border-input text-label h-10 cursor-not-allowed rounded-lg bg-white px-4 text-sm font-semibold opacity-50 shadow-sm"
            >
              <ListFilter className="text-label mr-2 size-4" strokeWidth={2} />
              {t("common.filters")}
            </Button>
          </div>
        </div>

        {isLoading && <LoadingState />}

        {!isLoading && !isError && (
          <>
            {isEmpty ? (
              <EmptyState
                icon={Megaphone}
                title={t("campaign.emptyTitle")}
                description={t("campaign.emptyDescription")}
              />
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-[repeat(auto-fill,minmax(250px,1fr))]">
                {cardDataList.map((campaign) => (
                  <CampaignCard key={campaign.id} campaign={campaign} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </PageLayout>
  );
}
