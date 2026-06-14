import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/ui/Button";
import { MoneyInput } from "@/shared/ui/MoneyInput";
import { Label } from "@/shared/ui/Label";
import { Checkbox } from "@/shared/ui/Checkbox";
import { Textarea } from "@/shared/ui/Textarea";
import { Input } from "@/shared/ui/Input";
import { ROUTES } from "@/shared/constants";
import { FormPageLayout } from "@/shared/components/FormPageLayout";
import { cn, formatUzsCurrency } from "@/shared/utils";
import {
  PaymentMethodLogo,
  type PaymentMethodId,
} from "@/features/finances/components/PaymentMethodLogo";
import { useBalanceQuery } from "@/features/finances/api/queries";
import { useWithdrawMutation } from "@/features/finances/api/mutations";

const PAYMENT_METHODS: { id: PaymentMethodId; labelKey: string; descKey?: string }[] = [
  { id: "bank", labelKey: "finances.requestWithdrawal.methodBank", descKey: "finances.requestWithdrawal.methodBankDesc" },
  { id: "card", labelKey: "finances.requestWithdrawal.methodCard" },
  { id: "crypto", labelKey: "finances.requestWithdrawal.methodCrypto" },
  { id: "paypal", labelKey: "finances.requestWithdrawal.methodPayPal" },
];

const FAQ_KEYS = ["faq1", "faq2", "faq3"] as const;

export function RequestWithdrawalPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: balanceData } = useBalanceQuery();
  const { mutateAsync: requestWithdrawal, isPending } = useWithdrawMutation();

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodId>("bank");
  const [bankAccount, setBankAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [comment, setComment] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const availableBalance = balanceData?.currentBalance ?? 0;
  const numAmount = Number(amount.replace(/\D/g, "")) || 0;

  async function handleSubmit() {
    if (!confirmed) return;
    if (numAmount <= 0) {
      toast.error(t("finances.topUp.invalidAmount"));
      return;
    }

    try {
      await requestWithdrawal({
        amount: numAmount,
        destinationAccount: selectedMethod === "bank" ? bankAccount || selectedMethod : selectedMethod,
        comment: comment || undefined,
      });
      toast.success(t("finances.requestWithdrawal.success"));
      navigate(ROUTES.Finances);
    } catch {
      toast.error(t("common.somethingWentWrong"));
    }
  }

  const paymentRows = [
    { label: t("finances.requestWithdrawal.amountToWithdraw"), value: numAmount },
    { label: t("finances.requestWithdrawal.platformCommission"), value: 0 },
    { label: t("finances.requestWithdrawal.paymentMethodCommission"), value: 0 },
    { label: t("finances.requestWithdrawal.youWillReceive"), value: numAmount, emphasis: true },
  ];

  return (
    <FormPageLayout title={t("finances.requestWithdrawal.title")} backTo={ROUTES.Finances}>
      <div className="flex flex-col gap-6">
        <div className="border-border flex flex-col gap-6 rounded-xl border bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-1">
            <h2 className="text-foreground text-base font-semibold">
              {t("finances.requestWithdrawal.createRequest")}
            </h2>
            <p className="text-muted-foreground text-sm">
              {t("finances.requestWithdrawal.fillForm")}
            </p>
          </div>

          <div className="bg-muted/30 flex flex-col gap-1 rounded-lg p-4">
            <span className="text-muted-foreground text-sm">
              {t("finances.requestWithdrawal.availableToWithdraw")}
            </span>
            <div className="text-foreground text-2xl font-bold">
              {formatUzsCurrency(availableBalance)}
            </div>
            <p className="text-muted-foreground text-xs">
              {t("finances.requestWithdrawal.transferTime")}
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-label text-sm">
              {t("finances.requestWithdrawal.withdrawAmount")}{" "}
              <span className="text-destructive">*</span>
            </Label>
            <MoneyInput value={amount} onChange={setAmount} />
            <p className="text-muted-foreground text-xs">
              {t("finances.requestWithdrawal.minimumAmount")}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label className="text-label block text-sm">
              {t("finances.requestWithdrawal.method")}
            </Label>
            <div className="flex flex-col gap-2">
              {PAYMENT_METHODS.map(({ id, labelKey, descKey }) => {
                const isSelected = selectedMethod === id;
                return (
                  <div key={id} className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => setSelectedMethod(id)}
                      className={cn(
                        "w-full rounded-lg border px-4 py-3 text-left transition",
                        isSelected
                          ? "border-primary/30 bg-primary/5"
                          : "border-input hover:bg-muted/30 bg-white"
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              "flex size-4 shrink-0 items-center justify-center rounded-full border-2",
                              isSelected ? "border-primary" : "border-muted-foreground/40"
                            )}
                          >
                            {isSelected && (
                              <div className="bg-primary size-2 rounded-full" />
                            )}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-foreground text-sm font-medium">
                              {t(labelKey)}
                            </span>
                            {descKey && (
                              <span className="text-muted-foreground text-xs">{t(descKey)}</span>
                            )}
                          </div>
                        </div>
                        <PaymentMethodLogo method={id} />
                      </div>
                    </button>
                    {isSelected && id === "bank" && (
                      <div className="border-input border-x border-b rounded-b-lg bg-white px-4 py-3">
                        <div className="flex flex-col gap-1.5">
                          <Label className="text-label text-sm">
                            {t("finances.requestWithdrawal.checkingAccount")}
                          </Label>
                          <Input
                            value={bankAccount}
                            onChange={(e) => setBankAccount(e.target.value)}
                            placeholder="20 цифр"
                            className="border-input"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label className="text-label text-sm">{t("finances.requestWithdrawal.comment")}</Label>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t("common.typeMessagePlaceholder")}
              rows={4}
              className="border-input min-h-[112px] resize-none bg-white text-sm"
            />
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-foreground text-sm font-semibold">
              {t("finances.requestWithdrawal.paymentDetails")}
            </h3>
            <div className="divide-border border-border flex flex-col divide-y rounded-lg border">
              {paymentRows.map((row, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex items-center justify-between px-4 py-2 text-sm",
                    row.emphasis ? "text-foreground font-semibold" : "text-muted-foreground"
                  )}
                >
                  <span>{row.label}</span>
                  <span>{formatUzsCurrency(row.value)}</span>
                </div>
              ))}
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3">
            <Checkbox checked={confirmed} onCheckedChange={(v) => setConfirmed(!!v)} />
            <span className="text-label text-sm">
              {t("finances.requestWithdrawal.confirmTerms")}
            </span>
          </label>

          <div className="border-border flex items-center gap-3 border-t pt-6">
            <Button variant="outline" asChild>
              <Link to={ROUTES.Finances}>{t("common.cancel")}</Link>
            </Button>
            <Button
              className="flex-1"
              disabled={!confirmed || isPending || numAmount <= 0}
              onClick={handleSubmit}
            >
              {t("finances.requestWithdrawal.submit")}
            </Button>
          </div>
        </div>

        <div className="border-border flex flex-col gap-1 rounded-xl border bg-white p-6 shadow-sm">
          <h3 className="text-foreground text-sm font-semibold">
            {t("finances.requestWithdrawal.faqTitle")}
          </h3>
          <div className="divide-border flex flex-col divide-y">
            {FAQ_KEYS.map((key, i) => {
              const isOpen = openFaq === i;
              return (
                <div key={key} className="flex flex-col">
                  <button
                    type="button"
                    className="text-label hover:text-foreground flex w-full items-center justify-between py-3 text-left text-sm font-medium transition"
                    onClick={() => setOpenFaq(isOpen ? null : i)}
                    aria-expanded={isOpen}
                  >
                    {t(`finances.requestWithdrawal.${key}`)}
                    {isOpen ? (
                      <ChevronUp className="text-muted-foreground size-4 shrink-0" />
                    ) : (
                      <ChevronDown className="text-muted-foreground size-4 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="text-muted-foreground pb-3 text-sm">
                      {t(`finances.requestWithdrawal.${key}Answer`)}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </FormPageLayout>
  );
}
