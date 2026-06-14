import { FlowStepCard } from "@/features/auth/components/FlowStepCard";
import { RegistrationCodeVerificationStep } from "@/features/auth/components/RegistrationCodeVerificationStep";
import { Trans, useTranslation } from "react-i18next";

interface RegistrationConfirmContactCardProps {
  emailOrPhone: string;
  onBack: () => void;
  onSuccess: () => void;
}

export function RegistrationConfirmContactCard({
  emailOrPhone,
  onBack,
  onSuccess,
}: RegistrationConfirmContactCardProps) {
  const { t } = useTranslation();

  return (
    <FlowStepCard
      title={t("auth.confirmContact.title")}
      subtitle={
        <Trans
          i18nKey="auth.confirmContact.subtitle1"
          values={{ emailOrPhone }}
          // eslint-disable-next-line @typescript-eslint/naming-convention -- i18next's Trans requires numeric keys matching <1>...</1> in the translation
          components={{ 1: <span className="text-foreground font-semibold" /> }}
        />
      }
      onBack={onBack}
    >
      <div>
        <RegistrationCodeVerificationStep emailOrPhone={emailOrPhone} onSuccess={onSuccess} />
      </div>
    </FlowStepCard>
  );
}
