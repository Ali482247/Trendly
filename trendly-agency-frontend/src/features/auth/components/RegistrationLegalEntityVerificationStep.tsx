import { useState } from "react";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { Tabs, TabsList, TabsTrigger } from "@/shared/ui/Tabs";
import { useTranslation } from "react-i18next";

type VerificationProvider = "oneid" | "eri";

interface RegistrationLegalEntityVerificationStepProps {
  onSuccess: () => void;
}

export function RegistrationLegalEntityVerificationStep({
  onSuccess,
}: RegistrationLegalEntityVerificationStepProps) {
  const { t } = useTranslation();
  const [provider, setProvider] = useState<VerificationProvider>("oneid");

  return (
    <div className="flex w-full flex-col gap-8">
      <div className="flex flex-col gap-0 px-8">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-foreground text-2xl leading-8 font-semibold">
            {t("auth.oneid.title")}
          </h2>
          <h3 className="text-muted-foreground text-[16px] leading-6 font-normal">
            {t("auth.oneid.subtitle")}
          </h3>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <Tabs
          value={provider}
          onValueChange={(value) => setProvider(value as VerificationProvider)}
          className="border-border w-full gap-0 border-b"
        >
          <TabsList
            variant="line"
            className="h-auto w-full justify-start gap-8 rounded-none bg-transparent px-8 py-0"
          >
            <TabsTrigger
              value="oneid"
              className="text-muted-foreground data-[state=active]:text-primary h-auto flex-none rounded-none px-1 pb-4 text-sm font-bold tracking-widest uppercase"
            >
              {t("auth.oneId")}
            </TabsTrigger>
            <TabsTrigger
              value="eri"
              className="text-muted-foreground data-[state=active]:text-primary h-auto flex-none rounded-none px-1 pb-4 text-sm font-bold tracking-widest uppercase"
            >
              {t("auth.eri")}
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <form
          className="flex flex-col gap-5 px-8"
          onSubmit={(event) => {
            event.preventDefault();
            onSuccess();
          }}
        >
          <div className="flex flex-col gap-1.5">
            <label htmlFor="verification-login" className="text-label text-sm font-medium">
              {t("auth.login")}*
            </label>
            <Input
              id="verification-login"
              placeholder={t("auth.enterLogin")}
              autoComplete="username"
              required
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="verification-password" className="text-label text-sm font-medium">
              {t("auth.password")}*
            </label>
            <Input
              id="verification-password"
              type="password"
              placeholder={t("auth.enterPassword")}
              autoComplete="current-password"
              required
            />
          </div>

          <Button type="submit" size="lg" className="w-full font-semibold">
            {t("auth.submit")}
          </Button>
        </form>

        <Button
          type="button"
          variant="link"
          size="sm"
          onClick={onSuccess}
          className="text-primary mx-auto h-auto px-0 py-0 text-sm leading-6 font-semibold hover:no-underline"
        >
          {t("common.skip")}
        </Button>
      </div>
    </div>
  );
}
