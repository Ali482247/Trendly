import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoadingButton } from "@/shared/ui/LoadingButton";
import { FormErrorAlert } from "@/shared/ui/FormErrorAlert";
import { SelectItemWithDescription } from "@/shared/ui/Select";
import {
  registrationContactStepSchema,
  type RegistrationContactStepValues,
} from "@/features/auth/schemas/registration-contact-step";
import { UserProfileType } from "@/features/auth/types";
import {
  FieldGroup,
  FormPasswordField,
  FormSelectField,
  FormTextField,
} from "@/shared/components/FormFields";
import { Trans, useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { privacyPolicyUrl } from "@/shared/constants";
import { getCurrentUiLocale } from "@/shared/utils/locale";

const ACCOUNT_TYPE_OPTIONS = [
  {
    value: UserProfileType.LegalEntity,
    labelKey: "auth.accountTypeLegalEntityLabel",
    descKey: "auth.accountTypeLegalEntityDesc",
    fallbackLabel: "Legal Entity (LE)",
    fallbackDesc: "For companies and organizations",
  },
  {
    value: UserProfileType.IndividualEntrepreneur,
    labelKey: "auth.accountTypeIndividualLabel",
    descKey: "auth.accountTypeIndividualDesc",
    fallbackLabel: "Individual (IND)",
    fallbackDesc: "For influencers and personal accounts",
  },
];

export interface RegistrationContactStepData {
  accountType: UserProfileType;
  fullName: string;
  emailOrPhone: string;
  password: string;
}

export interface RegistrationContactStepProps {
  onSuccess: (data: RegistrationContactStepData) => void | Promise<void>;
  initialValues?: Partial<RegistrationContactStepData>;
  registerError?: string | null;
  isSubmitting?: boolean;
}

export function RegistrationContactStep({
  onSuccess,
  initialValues,
  registerError,
  isSubmitting = false,
}: RegistrationContactStepProps) {
  const { t } = useTranslation();
  const initialAccountType =
    initialValues?.accountType === UserProfileType.LegalEntity ||
    initialValues?.accountType === UserProfileType.IndividualEntrepreneur
      ? initialValues.accountType
      : ("" as unknown as RegistrationContactStepValues["accountType"]);

  const { control, handleSubmit } = useForm<RegistrationContactStepValues>({
    resolver: zodResolver(registrationContactStepSchema),
    defaultValues: {
      accountType: initialAccountType,
      fullName: initialValues?.fullName ?? "",
      emailOrPhone: initialValues?.emailOrPhone ?? "",
      password: initialValues?.password ?? "",
      confirmPassword: "",
    },
  });

  const onSubmit = handleSubmit((values) => {
    const acctType = values.accountType as UserProfileType;

    void onSuccess({
      accountType: acctType,
      fullName: values.fullName.trim(),
      emailOrPhone: values.emailOrPhone.trim(),
      password: values.password,
    });
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <FieldGroup>
        <FormSelectField
          control={control}
          name="accountType"
          label={t("auth.accountType")}
          placeholder={t("common.select")}
          required
        >
          {ACCOUNT_TYPE_OPTIONS.map((opt) => (
            <SelectItemWithDescription
              key={opt.value}
              value={opt.value}
              label={t(opt.labelKey, opt.fallbackLabel)}
              description={t(opt.descKey, opt.fallbackDesc)}
            />
          ))}
        </FormSelectField>

        <FormTextField
          control={control}
          name="fullName"
          label={t("auth.fullName")}
          placeholder={t("auth.fullName")}
          required
        />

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
        <FormPasswordField
          control={control}
          name="confirmPassword"
          label={t("auth.confirmPassword")}
          placeholder={t("auth.enterConfirmPassword")}
          required
        />
      </FieldGroup>
      <FormErrorAlert message={registerError} />
      <LoadingButton
        type="submit"
        size="lg"
        isLoading={isSubmitting}
        loadingText={t("auth.submitting")}
        className="w-full font-semibold"
      >
        {t("auth.submit")}
      </LoadingButton>
      <p className="text-muted-foreground text-center text-sm">
        <Trans
          i18nKey="auth.termsAcceptance"
          defaults="By registering, you accept the <offer>Offer</offer> and <privacy>Privacy Policy</privacy>."
          components={{
            offer: (
              <a
                href="#"
                className="hover:text-foreground font-medium underline underline-offset-2"
              />
            ),
            privacy: (
              <Link
                to={privacyPolicyUrl(getCurrentUiLocale())}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground font-medium underline underline-offset-2"
              />
            ),
          }}
        />
      </p>
    </form>
  );
}
