import { useTranslation } from "react-i18next";
import { ComingSoonState } from "@/shared/components/ComingSoonState";

export function AccessTab() {
  const { t } = useTranslation();

  return (
    <ComingSoonState
      title={t("profile.access.comingSoonTitle")}
      description={t("profile.access.comingSoonDescription")}
    />
  );
}
