import { useTranslation } from "react-i18next";
import { ComingSoonState } from "@/shared/components/ComingSoonState";

export function ReferralsTab() {
  const { t } = useTranslation();

  return (
    <ComingSoonState
      title={t("profile.referrals.comingSoonTitle")}
      description={t("profile.referrals.comingSoonDescription")}
    />
  );
}
