import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/shared/ui/Button";
import { MoneyInput } from "@/shared/ui/MoneyInput";
import { Label } from "@/shared/ui/Label";
import { ROUTES } from "@/shared/constants";
import { FormPageLayout } from "@/shared/components/FormPageLayout";
import { useTopUpMutation } from "@/features/finances/api/mutations";

type TopUpMethodId = "click" | "payme" | "visa" | "bank";

const TOP_UP_METHODS: TopUpMethodId[] = ["click", "payme", "visa", "bank"];

const PROVIDER_BY_METHOD: Record<TopUpMethodId, string> = {
  click: "Click",
  payme: "Payme",
  bank: "Bank",
  visa: "Visa",
};

export function TopUpPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { mutateAsync: requestTopUp, isPending } = useTopUpMutation();

  const [selectedMethod, setSelectedMethod] = useState<TopUpMethodId>("click");
  const [amount, setAmount] = useState("");

  async function handleSubmit() {
    const numAmount = Number(amount.replace(/\D/g, ""));
    if (numAmount <= 0) {
      toast.error(t("finances.topUp.invalidAmount"));
      return;
    }

    try {
      await requestTopUp({
        amount: numAmount,
        provider: PROVIDER_BY_METHOD[selectedMethod],
      });
      toast.success(t("finances.topUp.success"));
      navigate(ROUTES.Finances);
    } catch {
      toast.error(t("common.somethingWentWrong"));
    }
  }

  return (
    <FormPageLayout title={t("finances.topUp.title")} backTo={ROUTES.Finances}>
      <div className="flex flex-col gap-6">
        <div className="border-border flex flex-col gap-6 rounded-xl border bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-1">
            <h2 className="text-foreground text-base font-semibold">
              {t("finances.topUp.chooseType")}
            </h2>
            <p className="text-muted-foreground text-sm">{t("finances.topUp.description")}</p>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-label text-sm">
              {t("finances.topUp.amount")} <span className="text-destructive">*</span>
            </Label>
            <MoneyInput value={amount} onChange={setAmount} placeholder="100 000" />
            <p className="text-muted-foreground text-xs">{t("finances.topUp.minAmount")}</p>
          </div>

          <div className="flex flex-col gap-2">
            <Label className="text-label block text-sm">{t("finances.topUp.method")}</Label>
            <div className="flex flex-col gap-2">
              {TOP_UP_METHODS.map((id) => {
                const isSelected = selectedMethod === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelectedMethod(id)}
                    className={`w-full rounded-lg border px-4 py-3 text-left transition ${
                      isSelected
                        ? "border-primary/30 bg-primary/5"
                        : "border-input hover:bg-muted/30 bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex size-4 shrink-0 items-center justify-center rounded-full border-2 ${
                          isSelected ? "border-primary" : "border-muted-foreground/40"
                        }`}
                      >
                        {isSelected && <div className="bg-primary size-2 rounded-full" />}
                      </div>
                      <span className="text-foreground text-sm font-medium">
                        {t(`finances.topUp.methods.${id}`)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-border flex items-center justify-end gap-3 border-t pt-6">
            <Button variant="outline" asChild>
              <Link to={ROUTES.Finances}>{t("common.cancel")}</Link>
            </Button>
            <Button onClick={handleSubmit} disabled={isPending}>
              {t("finances.topUp.submit")}
            </Button>
          </div>
        </div>
      </div>
    </FormPageLayout>
  );
}
