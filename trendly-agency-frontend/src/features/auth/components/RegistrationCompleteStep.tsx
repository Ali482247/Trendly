import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { loadDashboardPage } from "@/features/dashboard";
import { ROUTES } from "@/shared/constants";
import { usePersistentPending } from "@/shared/hooks/usePersistentPending";
import { LoadingButton } from "@/shared/ui/LoadingButton";
import { CreditCard, FileText, Check } from "lucide-react";
import { useTranslation } from "react-i18next";

interface FeatureRowProps {
  icon: ReactNode;
  title: string;
  description: string;
  delay: string;
}

function FeatureRow({ icon, title, description, delay }: FeatureRowProps) {
  return (
    <div
      className="flex animate-[fadeSlideUp_0.4s_ease_both] items-start gap-4"
      style={{ animationDelay: delay }}
    >
      <div className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-white">
        {icon}
      </div>
      <div className="flex flex-col gap-1 pt-1.5">
        <span className="text-foreground text-[18px] leading-[28px] font-medium">{title}</span>
        <span className="text-muted-foreground text-[16px] leading-[24px] font-normal">
          {description}
        </span>
      </div>
    </div>
  );
}

export function RegistrationCompleteStep() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { isPendingAfterSuccess, beginPersistentPending } = usePersistentPending();

  const handleGoToDashboard = () => {
    beginPersistentPending();
    void loadDashboardPage();
    navigate(ROUTES.AgencySetup, { replace: true });
  };

  return (
    <div className="flex w-full flex-col gap-8">
      <div className="flex flex-col items-center gap-3">
        <div
          className="bg-secondary flex size-14 animate-[fadeSlideUp_0.35s_ease_both] items-center justify-center rounded-full"
          style={{ animationDelay: "0ms" }}
        >
          <Check className="text-primary size-7 stroke-[2.33px]" aria-hidden="true" />
        </div>
        <div
          className="flex animate-[fadeSlideUp_0.35s_ease_both] flex-col gap-[6px] text-center"
          style={{ animationDelay: "60ms" }}
        >
          <h2 className="text-foreground text-[24px] leading-[32px] font-semibold">
            {t("auth.complete.title")}
          </h2>
          <p className="text-muted-foreground text-[16px] leading-[24px] font-normal">
            {t("auth.complete.subtitle")}
          </p>
        </div>
      </div>

      <div
        className="bg-secondary flex w-full animate-[fadeSlideUp_0.35s_ease_both] flex-col gap-3 rounded-xl p-4"
        style={{ animationDelay: "120ms" }}
      >
        <FeatureRow
          icon={
            <CreditCard
              className="text-primary absolute size-5 stroke-[1.67px]"
              aria-hidden="true"
            />
          }
          title={t("auth.complete.feature1.title")}
          description={t("auth.complete.feature1.desc")}
          delay="160ms"
        />
        <FeatureRow
          icon={
            <FileText className="text-primary absolute size-5 stroke-[1.67px]" aria-hidden="true" />
          }
          title={t("auth.complete.feature2.title")}
          description={t("auth.complete.feature2.desc")}
          delay="200ms"
        />
      </div>

      <div
        className="flex w-full animate-[fadeSlideUp_0.35s_ease_both] flex-col gap-4"
        style={{ animationDelay: "240ms" }}
      >
        <LoadingButton
          type="button"
          size="lg"
          isLoading={isPendingAfterSuccess}
          className="w-full font-semibold"
          onClick={handleGoToDashboard}
        >
          {t("auth.complete.goToDashboard")}
        </LoadingButton>
      </div>
    </div>
  );
}
