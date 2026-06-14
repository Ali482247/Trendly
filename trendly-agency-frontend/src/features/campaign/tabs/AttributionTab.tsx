import { useTranslation } from "react-i18next";
import { ComingSoonState } from "@/shared/components/ComingSoonState";

interface AttributionTabProps {
  campaignId: string;
}

export function AttributionTab(_props: AttributionTabProps) {
  const { t } = useTranslation();

  return (
    <ComingSoonState
      title={t("campaign.attribution.comingSoonTitle", "Attribution is coming soon")}
      description={t(
        "campaign.attribution.comingSoonDescription",
        "We're polishing UTM tracking and promocodes. You'll be able to generate trackable links and codes for each influencer here."
      )}
    />
  );
}
