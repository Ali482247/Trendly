import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AuthLayout } from "@/features/auth/layouts/AuthLayout";
import { SignInForm } from "@/features/auth/components/SignInForm";
import { AuthCard } from "@/features/auth/components/AuthCard";
import { RegistrationConfirmContactCard } from "@/features/auth/components/RegistrationConfirmContactCard";
import { useResendCodeMutation } from "@/features/auth/api/mutations";
import { loadDashboardPage } from "@/features/dashboard";
import { ROUTES } from "@/shared/constants";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";

export function SignInPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [unverifiedContact, setUnverifiedContact] = useState<string | null>(null);
  const resendCodeMutation = useResendCodeMutation();
  useDocumentTitle(t("auth.login"));

  const handleUnverified = (emailOrPhone: string) => {
    setUnverifiedContact(emailOrPhone);
    resendCodeMutation.mutate({ emailOrPhone });
  };

  const handleVerifySuccess = useCallback(() => {
    void loadDashboardPage();
    navigate(ROUTES.Dashboard, { replace: true });
  }, [navigate]);

  if (unverifiedContact) {
    return (
      <AuthLayout>
        <RegistrationConfirmContactCard
          emailOrPhone={unverifiedContact}
          onBack={() => setUnverifiedContact(null)}
          onSuccess={handleVerifySuccess}
        />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <AuthCard activeTab="signin">
        <SignInForm onUnverified={handleUnverified} />
      </AuthCard>
    </AuthLayout>
  );
}
