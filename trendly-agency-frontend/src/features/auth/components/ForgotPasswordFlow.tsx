import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, useLocation } from "react-router-dom";
import { Check } from "lucide-react";
import { Trans, useTranslation } from "react-i18next";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import { AuthLayout } from "@/features/auth/layouts/AuthLayout";
import { FlowStepCard } from "@/features/auth/components/FlowStepCard";
import { LoadingButton } from "@/shared/ui/LoadingButton";
import { FormErrorAlert } from "@/shared/ui/FormErrorAlert";
import { FieldGroup, FormTextField, FormPasswordField } from "@/shared/components/FormFields";
import { Button } from "@/shared/ui/Button";
import { ROUTES } from "@/shared/constants";
import { ApiError } from "@/shared/types/api";
import { useApiErrorMessage } from "@/shared/api/error-messages";
import { useForgotPasswordMutation, useResetPasswordMutation } from "@/features/auth/api/mutations";
import {
  forgotPasswordEmailSchema,
  type ForgotPasswordEmailValues,
  forgotPasswordCodeSchema,
  type ForgotPasswordCodeValues,
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/features/auth/schemas/forgot-password";

type Step = "enter-contact" | "verify-code" | "new-password" | "success";

export function ForgotPasswordFlow() {
  const { t } = useTranslation();
  const resolveError = useApiErrorMessage();
  useDocumentTitle(t("auth.forgotPassword.title"));
  const navigate = useNavigate();
  const location = useLocation();

  const prefilledValue = (location.state as { emailOrPhone?: string } | null)?.emailOrPhone ?? "";

  const [step, setStep] = useState<Step>("enter-contact");
  const [emailOrPhone, setEmailOrPhone] = useState(prefilledValue);
  const [verifiedCode, setVerifiedCode] = useState("");

  const forgotMutation = useForgotPasswordMutation();
  const resetMutation = useResetPasswordMutation();

  const enterContactForm = useForm<ForgotPasswordEmailValues>({
    resolver: zodResolver(forgotPasswordEmailSchema),
    defaultValues: { emailOrPhone: prefilledValue },
  });

  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSendCode = enterContactForm.handleSubmit(async (values) => {
    setSubmitError(null);
    try {
      await forgotMutation.mutateAsync({ emailOrPhone: values.emailOrPhone.trim() });
      setEmailOrPhone(values.emailOrPhone.trim());
      setStep("verify-code");
    } catch (err) {
      setSubmitError(resolveError(err));
    }
  });

  const codeForm = useForm<ForgotPasswordCodeValues>({
    resolver: zodResolver(forgotPasswordCodeSchema),
    defaultValues: { code: "" },
  });

  const [secondsLeft, setSecondsLeft] = useState(30);
  const canResend = secondsLeft === 0;

  useEffect(() => {
    if (step !== "verify-code") return;
    setSecondsLeft(30);
  }, [step]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setTimeout(() => setSecondsLeft((p) => p - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  const handleResend = async () => {
    if (!canResend || forgotMutation.isPending) return;
    try {
      await forgotMutation.mutateAsync({ emailOrPhone });
      setSecondsLeft(30);
    } catch (err) {
      codeForm.setError("code", { message: resolveError(err) });
    }
  };

  const handleVerifyCode = codeForm.handleSubmit(async (values) => {
    setVerifiedCode(values.code.trim());
    setStep("new-password");
  });

  const passwordForm = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", confirmNewPassword: "" },
  });

  const [resetError, setResetError] = useState<string | null>(null);
  const watchPassword = passwordForm.watch("newPassword");
  const hasMinLength = (watchPassword?.length ?? 0) >= 8;
  const hasSpecialChar = /[^a-zA-Z0-9]/.test(watchPassword ?? "");

  const handleResetPassword = passwordForm.handleSubmit(async (values) => {
    setResetError(null);
    try {
      await resetMutation.mutateAsync({
        emailOrPhone,
        code: verifiedCode,
        newPassword: values.newPassword,
        confirmNewPassword: values.confirmNewPassword,
      });
      setStep("success");
    } catch (err) {
      const message = resolveError(err);
      const isCodeError = err instanceof ApiError && err.code?.startsWith("code.");
      if (isCodeError) {
        setStep("verify-code");
        codeForm.setError("code", { message });
      } else {
        setResetError(message);
      }
    }
  });

  const goBack = useCallback(() => navigate(ROUTES.SignIn), [navigate]);

  if (step === "enter-contact") {
    return (
      <AuthLayout>
        <FlowStepCard
          title={t("auth.forgotPassword.title")}
          subtitle={t("auth.forgotPassword.subtitle")}
          onBack={goBack}
        >
          <form onSubmit={handleSendCode} className="flex flex-col gap-5">
            <FormErrorAlert message={submitError} />
            <FieldGroup>
              <FormTextField
                control={enterContactForm.control}
                name="emailOrPhone"
                label={t("auth.emailOrPhone")}
                placeholder={t("auth.emailOrPhonePlaceholder")}
                required
              />
            </FieldGroup>
            <LoadingButton
              type="submit"
              size="lg"
              isLoading={forgotMutation.isPending}
              loadingText={t("auth.forgotPassword.sending")}
              className="h-12 w-full"
            >
              {t("common.submit")}
            </LoadingButton>
          </form>
        </FlowStepCard>
      </AuthLayout>
    );
  }

  if (step === "verify-code") {
    return (
      <AuthLayout>
        <FlowStepCard
          title={t("auth.confirmContact.title")}
          subtitle={
            <Trans i18nKey="auth.confirmContact.subtitle1" values={{ emailOrPhone }}>
              We&apos;ve sent a verification code to{" "}
              <span className="text-foreground font-semibold">{emailOrPhone}</span>.
            </Trans>
          }
          onBack={() => setStep("enter-contact")}
        >
          <div className="flex flex-col gap-5">
            <form onSubmit={handleVerifyCode} className="flex flex-col gap-5">
              <FieldGroup>
                <FormTextField
                  control={codeForm.control}
                  name="code"
                  label={t("auth.verificationCode")}
                  placeholder={t("auth.enterCode")}
                  autoComplete="one-time-code"
                  maxLength={6}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  transformValue={(value) => value.replace(/\D/g, "")}
                  required
                />
              </FieldGroup>
              <LoadingButton type="submit" size="lg" className="h-12 w-full">
                {t("auth.verify")}
              </LoadingButton>
            </form>

            <div className="flex flex-col gap-1 text-center text-sm">
              {canResend ? (
                <LoadingButton
                  type="button"
                  variant="link"
                  size="default"
                  onClick={handleResend}
                  isLoading={forgotMutation.isPending}
                  loadingText={t("auth.resending")}
                  className="text-primary hover:text-primary/90 disabled:text-primary/60 h-auto px-0 py-0 no-underline hover:no-underline"
                >
                  {t("auth.resendCode")}
                </LoadingButton>
              ) : (
                <span className="text-muted-foreground">
                  <Trans i18nKey="auth.resendIn" count={secondsLeft}>
                    You can resend the code in {{ count: secondsLeft }}s
                  </Trans>
                </span>
              )}
            </div>

            <p className="text-muted-foreground text-center text-xs">{t("auth.codeExpires")}</p>
          </div>
        </FlowStepCard>
      </AuthLayout>
    );
  }

  if (step === "new-password") {
    return (
      <AuthLayout>
        <FlowStepCard
          title={t("auth.forgotPassword.setNewPassword")}
          subtitle={t("auth.forgotPassword.newPasswordSubtitle")}
        >
          <form onSubmit={handleResetPassword} className="flex flex-col gap-5">
            <FormErrorAlert message={resetError} />
            <FieldGroup>
              <FormPasswordField
                control={passwordForm.control}
                name="newPassword"
                label={t("auth.password")}
                placeholder={t("auth.enterPassword")}
                required
              />
              <FormPasswordField
                control={passwordForm.control}
                name="confirmNewPassword"
                label={t("auth.confirmPassword")}
                placeholder={t("auth.enterConfirmPassword")}
                required
              />
            </FieldGroup>

            <div className="flex flex-col gap-2">
              <PasswordCheck met={hasMinLength} label={t("auth.forgotPassword.minChars")} />
              <PasswordCheck met={hasSpecialChar} label={t("auth.forgotPassword.specialChar")} />
            </div>

            <LoadingButton
              type="submit"
              size="lg"
              isLoading={resetMutation.isPending}
              loadingText={t("auth.forgotPassword.resetting")}
              className="h-12 w-full"
            >
              {t("auth.forgotPassword.resetPassword")}
            </LoadingButton>
          </form>

          <div className="pt-2 text-center">
            <button type="button" onClick={goBack} className="text-primary text-sm font-medium">
              {t("auth.forgotPassword.backToLogin")}
            </button>
          </div>
        </FlowStepCard>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <FlowStepCard>
        <div className="flex flex-col items-center gap-6">
          <div className="bg-primary/10 flex size-12 items-center justify-center rounded-full">
            <Check className="text-primary size-5" />
          </div>
          <div className="flex flex-col gap-1.5 text-center">
            <h2 className="text-foreground text-2xl font-semibold">
              {t("auth.forgotPassword.successTitle")}
            </h2>
            <p className="text-muted-foreground text-base">
              {t("auth.forgotPassword.successSubtitle")}
            </p>
          </div>
          <Button size="lg" className="h-12 w-full" onClick={goBack}>
            {t("auth.forgotPassword.continue")}
          </Button>
        </div>
      </FlowStepCard>
    </AuthLayout>
  );
}

function PasswordCheck({ met, label }: { met: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={`flex size-5 shrink-0 items-center justify-center rounded-full ${
          met ? "bg-primary/10" : "bg-muted"
        }`}
      >
        <Check className={`size-3 ${met ? "text-primary" : "text-muted-foreground"}`} />
      </div>
      <span className={`text-sm ${met ? "text-foreground" : "text-muted-foreground"}`}>
        {label}
      </span>
    </div>
  );
}
