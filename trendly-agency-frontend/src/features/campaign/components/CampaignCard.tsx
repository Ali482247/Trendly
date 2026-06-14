import { Link } from "react-router-dom";
import { Button } from "@/shared/ui/Button";
import type { CampaignCardData } from "@/features/campaign/types";
import { campaignDetailUrl } from "@/shared/constants/routes";
import { useTranslation } from "react-i18next";

interface CampaignCardProps {
  campaign: CampaignCardData;
}

export function CampaignCard({ campaign }: CampaignCardProps) {
  const { t } = useTranslation();
  const period = `${campaign.periodStart} - ${campaign.periodEnd}`;

  return (
    <div className="group border-border flex h-full flex-col rounded-[16px] border bg-white shadow-sm transition-all">
      <div className="border-border flex flex-col gap-1 border-b p-5">
        <div className="text-foreground line-clamp-1 text-[16px] leading-[24px] font-semibold">
          {campaign.name}
        </div>
        <div className="text-muted-foreground text-[14px] leading-[20px] font-medium">
          {campaign.startDate}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex flex-col gap-0.5">
          <div className="text-foreground text-[16px] leading-[24px] font-bold">
            {campaign.budget}
          </div>
          <div className="text-muted-foreground text-[14px] leading-[20px] font-medium">
            {t("campaign.budgetLabel")}
          </div>
        </div>

        <div className="flex flex-col gap-0.5">
          <div className="text-foreground text-[16px] leading-[24px] font-bold">{period}</div>
          <div className="text-muted-foreground text-[14px] leading-[20px] font-medium">
            {t("campaign.periodLabel")}
          </div>
        </div>
      </div>

      <div className="mt-auto p-5 pt-0">
        <Button
          variant="secondary"
          className="bg-muted text-foreground hover:bg-border h-10 w-full rounded-[8px] border-none text-[14px] font-semibold shadow-none"
          asChild
        >
          <Link to={campaignDetailUrl(campaign.id)}>{t("common.open")}</Link>
        </Button>
      </div>
    </div>
  );
}
