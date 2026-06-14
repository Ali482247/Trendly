import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { authKeys } from "@/features/auth/api/keys";
import { loadDashboardPage } from "@/features/dashboard";
import { LoadingButton } from "@/shared/ui/LoadingButton";
import { Checkbox } from "@/shared/ui/Checkbox";
import { FormErrorAlert } from "@/shared/ui/FormErrorAlert";
import { signInFormSchema, type SignInFormValues } from "@/features/auth/schemas/sign-in-form";
import { useBrandLoginMutation } from "@/features/auth/api/mutations";
import { ROUTES } from "@/shared/constants";
import { tokenStore } from "@/shared/api/token-store";
import { ApiError } from "@/shared/types/api";
import { useApiErrorMessage } from "@/shared/api/error-messages";
import { FieldGroup, FormPasswordField, FormTextField } from "@/shared/components/FormFields";
import { usePersistentPending } from "@/shared/hooks/usePersistentPending";
import { FieldLabel } from "@/shared/ui/Field";
import { useTranslation } from "react-i18next";

export interface SignInFormProps {
  onUnverified?: (emailOrPhone: string) => void;
}

export function SignInForm({ onUnverified }: SignInFormProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const resolveError = useApiErrorMessage();
  const queryClient = useQueryClient();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const loginMutation = useBrandLoginMutation();
  const { isPendingAfterSuccess, beginPersistentPending, resetPersistentPending } =
    usePersistentPending();

  const { control, handleSubmit, setValue, watch } = useForm<SignInFormValues>({
    resolver: zodResolver(signInFormSchema),
    defaultValues: {
      emailOrPhone: "",
      password: "",
      rememberMe: false,
    },
  });

  const rememberMe = watch("rememberMe");

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    resetPersistentPending();
    try {
      const tokens = await loginMutation.mutateAsync({
        emailOrPhone: values.emailOrPhone.trim(),
        password: values.password,
      });
      tokenStore.setTokens(tokens.accessToken, tokens.refreshToken, values.rememberMe);
      queryClient.setQueryData(authKeys.session(), tokens);
      queryClient.removeQueries({ queryKey: authKeys.sessionNullable() });
      beginPersistentPending();
      void loadDashboardPage();
      navigate(ROUTES.Dashboard, { replace: true });
    } catch (err) {
      resetPersistentPending();
      if (err instanceof ApiError && err.requiresVerification && onUnverified) {
        onUnverified(values.emailOrPhone.trim());
        return;
      }
      setSubmitError(resolveError(err));
    }
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <FormErrorAlert message={submitError} />
      <FieldGroup>
        <FormTextField
          control={control}
          name="emailOrPhone"
          label={t("auth.emailOrPhone")}
          placeholder={t("auth.emailOrPhonePlaceholder")}
          required
        />
        <FormPasswordField
          control={control}
          name="password"
          label={t("auth.password")}
          placeholder={t("auth.enterPassword")}
          required
        />
      </FieldGroup>

      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Checkbox
            id="rememberMe"
            checked={rememberMe}
            onCheckedChange={(checked) => setValue("rememberMe", checked === true)}
            className="border-input-border rounded-[4px]"
          />
          <FieldLabel
            htmlFor="rememberMe"
            className="text-foreground cursor-pointer text-sm font-medium"
          >
            {t("auth.rememberMe")}
          </FieldLabel>
        </div>
        <button
          type="button"
          onClick={() =>
            navigate(ROUTES.ForgotPassword, {
              state: { emailOrPhone: watch("emailOrPhone") },
            })
          }
          className="text-primary text-sm font-medium no-underline hover:underline"
        >
          {t("auth.forgotPassword.title")}
        </button>
      </div>

      <LoadingButton
        type="submit"
        size="lg"
        isLoading={loginMutation.isPending || isPendingAfterSuccess}
        loadingText={t("auth.signingIn")}
        className="w-full text-sm font-semibold"
      >
        {t("auth.signIn")}
      </LoadingButton>

      <p className="text-muted-foreground text-center text-[14px]">{t("auth.resetPasswordEDS")}</p>
    </form>
  );
}
