import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import { AuthLayout } from "@/features/auth/layouts/AuthLayout";
import { AuthCard } from "@/features/auth/components/AuthCard";
import {
  RegistrationContactStep,
  type RegistrationContactStepData,
} from "@/features/auth/components/RegistrationContactStep";
import { RegistrationConfirmContactCard } from "@/features/auth/components/RegistrationConfirmContactCard";
import { RegistrationCompleteStep } from "@/features/auth/components/RegistrationCompleteStep";
import { RegistrationLegalEntityVerificationStep } from "@/features/auth/components/RegistrationLegalEntityVerificationStep";
import { FlowStepCard } from "@/features/auth/components/FlowStepCard";
import { useRegisterMutation } from "@/features/auth/api/mutations";
import { useApiErrorMessage } from "@/shared/api/error-messages";

type Step = 1 | 2 | 3 | 4;

export function RegistrationFlow() {
  const { t } = useTranslation();
  const resolveError = useApiErrorMessage();
  useDocumentTitle(t("auth.tabs.registration"));
  const [step, setStepRaw] = useState<Step>(1);
  const [contactData, setContactData] = useState<RegistrationContactStepData | null>(null);
  const [registerError, setRegisterError] = useState<string | null>(null);
  const registerMutation = useRegisterMutation();

  const setStep = useCallback(
    (next: Step, data?: RegistrationContactStepData | null) => {
      const nextData = data !== undefined ? data : contactData;
      setStepRaw(next);
      setContactData(nextData);
    },
    [contactData]
  );

  const handleContactStepSuccess = async (data: RegistrationContactStepData) => {
    setContactData(data);
    setRegisterError(null);
    try {
      await registerMutation.mutateAsync({
        accountType: data.accountType,
        fullName: data.fullName,
        emailOrPhone: data.emailOrPhone,
        password: data.password,
      });
      setStep(2, data);
    } catch (err) {
      setRegisterError(resolveError(err));
    }
  };

  const handleVerifySuccess = () => {
    setStep(contactData?.accountType === "LegalEntity" ? 3 : 4);
  };

  const handleLegalVerificationSuccess = () => {
    setStep(4);
  };

  if (step === 1) {
    return (
      <AuthLayout>
        <AuthCard activeTab="registration">
          <RegistrationContactStep
            onSuccess={handleContactStepSuccess}
            initialValues={contactData ?? undefined}
            registerError={registerError}
            isSubmitting={registerMutation.isPending}
          />
        </AuthCard>
      </AuthLayout>
    );
  }

  if (step === 2 && contactData) {
    return (
      <AuthLayout>
        <RegistrationConfirmContactCard
          emailOrPhone={contactData.emailOrPhone}
          onBack={() => setStep(1)}
          onSuccess={handleVerifySuccess}
        />
      </AuthLayout>
    );
  }

  if (step === 3 && contactData?.accountType === "LegalEntity") {
    return (
      <AuthLayout>
        <FlowStepCard className="max-w-[400px] py-8" contentClassName="px-0">
          <RegistrationLegalEntityVerificationStep onSuccess={handleLegalVerificationSuccess} />
        </FlowStepCard>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <FlowStepCard className="max-w-[400px]">
        <RegistrationCompleteStep />
      </FlowStepCard>
    </AuthLayout>
  );
}
