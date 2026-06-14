import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { authKeys } from "@/features/auth/api/keys";
import { LoadingButton } from "@/shared/ui/LoadingButton";
import {
  registrationCodeVerificationStepSchema,
  type RegistrationCodeVerificationStepValues,
} from "@/features/auth/schemas/registration-code-verification-step";
import { useResendCodeMutation, useVerifyMutation } from "@/features/auth/api/mutations";
import { tokenStore } from "@/shared/api/token-store";
import { useApiErrorMessage } from "@/shared/api/error-messages";
import { FieldGroup, FormTextField } from "@/shared/components/FormFields";
import { Trans, useTranslation } from "react-i18next";

export interface RegistrationCodeVerificationStepProps {
  emailOrPhone: string;
  onSuccess: () => void;
}

export function RegistrationCodeVerificationStep({
  emailOrPhone,
  onSuccess,
}: RegistrationCodeVerificationStepProps) {
  const { t } = useTranslation();
  const resolveError = useApiErrorMessage();
  const queryClient = useQueryClient();
  const verifyMutation = useVerifyMutation();
  const resendCodeMutation = useResendCodeMutation();
  const [secondsLeft, setSecondsLeft] = useState(30);
  const canResend = secondsLeft === 0;

  useEffect(() => {
    setSecondsLeft(30);
  }, [emailOrPhone]);

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = window.setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  const { control, handleSubmit, setError } = useForm<RegistrationCodeVerificationStepValues>({
    resolver: zodResolver(registrationCodeVerificationStepSchema),
    defaultValues: { code: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const response = await verifyMutation.mutateAsync({
        emailOrPhone,
        code: values.code.trim(),
      });
      tokenStore.setTokens(response.accessToken, response.refreshToken, true);
      queryClient.setQueryData(authKeys.session(), response);
      queryClient.removeQueries({ queryKey: authKeys.sessionNullable() });
      onSuccess();
    } catch (err) {
      setError("code", { message: resolveError(err) });
    }
  });

  const handleResend = async () => {
    if (!canResend || resendCodeMutation.isPending) return;

    try {
      await resendCodeMutation.mutateAsync({ emailOrPhone });
      setSecondsLeft(30);
    } catch (err) {
      setError("code", { message: resolveError(err) });
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <FieldGroup>
          <FormTextField
            control={control}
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
        <LoadingButton
          type="submit"
          size="lg"
          isLoading={verifyMutation.isPending}
          loadingText={t("auth.verifying")}
          className="h-12 w-full"
        >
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
            isLoading={resendCodeMutation.isPending}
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
  );
}
