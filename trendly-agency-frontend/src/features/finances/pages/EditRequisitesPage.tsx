import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { Label } from "@/shared/ui/Label";
import { Checkbox } from "@/shared/ui/Checkbox";
import { ROUTES } from "@/shared/constants";
import { FormPageLayout } from "@/shared/components/FormPageLayout";
import { FormSection } from "@/shared/components/FormSection";
import { UploadDropzone } from "@/shared/components/UploadDropzone";
import { BulletList } from "@/shared/components/BulletList";
import { useBillingProfileQuery } from "@/features/finances/api/queries";
import { useUpsertBillingProfileMutation } from "@/features/finances/api/mutations";

export function EditRequisitesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: billingProfile } = useBillingProfileQuery();
  const { mutateAsync: upsertBillingProfile, isPending } = useUpsertBillingProfileMutation();

  const [form, setForm] = useState({
    companyName: "",
    inn: "",
    kpp: "",
    ogrn: "",
    legalAddress: "",
    bankName: "",
    bik: "",
    corrAccount: "",
    checkingAccount: "",
    contactPerson: "",
    position: "",
    email: "",
    phone: "",
    accuracyConfirmed: false,
    processingConfirmed: false,
  });

  useEffect(() => {
    if (billingProfile) {
      setForm((prev) => ({
        ...prev,
        companyName: billingProfile.companyName || "",
        inn: billingProfile.inn || "",
        kpp: billingProfile.kpp || "",
        ogrn: billingProfile.ogrn || "",
        legalAddress: billingProfile.legalAddress || "",
        bankName: billingProfile.bankName || "",
        bik: billingProfile.bik || "",
        corrAccount: billingProfile.correspondentAccount || "",
        checkingAccount: billingProfile.settlementAccount || "",
        contactPerson: billingProfile.contactPerson || "",
        position: billingProfile.position || "",
        email: billingProfile.email || "",
        phone: billingProfile.phone || "",
        accuracyConfirmed: true,
        processingConfirmed: true,
      }));
    }
  }, [billingProfile]);

  function handleChange(field: string, value: string | boolean) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit() {
    if (!form.accuracyConfirmed || !form.processingConfirmed) return;

    await upsertBillingProfile({
      companyName: form.companyName,
      bankName: form.bankName,
      inn: form.inn,
      bik: form.bik,
      settlementAccount: form.checkingAccount,
      correspondentAccount: form.corrAccount,
      kpp: form.kpp || undefined,
      ogrn: form.ogrn || undefined,
      legalAddress: form.legalAddress,
      contactPerson: form.contactPerson,
      position: form.position,
      email: form.email,
      phone: form.phone,
      isDataAccurate: form.accuracyConfirmed,
      termsAccepted: form.processingConfirmed,
    });
    navigate(ROUTES.Finances);
  }

  return (
    <FormPageLayout title={t("finances.editRequisites.title")} backTo={ROUTES.Finances}>
      <div className="flex flex-col gap-6">
        <FormSection title={t("finances.editRequisites.paymentDetails")}>
          <div className="flex flex-col gap-1.5">
            <Label className="text-label text-sm">{t("campaign.companyNameLabel")}</Label>
            <Input
              value={form.companyName}
              onChange={(e) => handleChange("companyName", e.target.value)}
              className="border-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label className="text-label text-sm">{t("finances.fields.inn")}</Label>
              <div className="flex flex-col gap-1">
                <Input
                  value={form.inn}
                  onChange={(e) => handleChange("inn", e.target.value)}
                  className="border-input"
                />
                <p className="text-muted-foreground text-xs">{t("finances.hints.inn")}</p>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-label text-sm">{t("finances.fields.kpp")}</Label>
              <div className="flex flex-col gap-1">
                <Input
                  value={form.kpp}
                  onChange={(e) => handleChange("kpp", e.target.value)}
                  className="border-input"
                />
                <p className="text-muted-foreground text-xs">{t("finances.hints.kpp")}</p>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-label text-sm">{t("finances.fields.ogrn")}</Label>
            <Input
              value={form.ogrn}
              onChange={(e) => handleChange("ogrn", e.target.value)}
              className="border-input"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-label text-sm">{t("finances.fields.legalAddress")}</Label>
            <Input
              value={form.legalAddress}
              onChange={(e) => handleChange("legalAddress", e.target.value)}
              className="border-input"
            />
          </div>
        </FormSection>

        <FormSection title={t("finances.editRequisites.bankDetails")}>
          <div className="flex flex-col gap-1.5">
            <Label className="text-label text-sm">{t("finances.fields.bankName")}</Label>
            <Input
              value={form.bankName}
              onChange={(e) => handleChange("bankName", e.target.value)}
              className="border-input"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label className="text-label text-sm">{t("finances.fields.bik")}</Label>
              <div className="flex flex-col gap-1">
                <Input
                  value={form.bik}
                  onChange={(e) => handleChange("bik", e.target.value)}
                  className="border-input"
                />
                <p className="text-muted-foreground text-xs">{t("finances.hints.bik")}</p>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-label text-sm">{t("finances.fields.corrAccount")}</Label>
              <div className="flex flex-col gap-1">
                <Input
                  value={form.corrAccount}
                  onChange={(e) => handleChange("corrAccount", e.target.value)}
                  className="border-input"
                />
                <p className="text-muted-foreground text-xs">{t("finances.hints.account20")}</p>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-label text-sm">{t("finances.fields.checkingAccount")}</Label>
            <div className="flex flex-col gap-1">
              <Input
                value={form.checkingAccount}
                onChange={(e) => handleChange("checkingAccount", e.target.value)}
                className="border-input"
              />
              <p className="text-muted-foreground text-xs">{t("finances.hints.account20")}</p>
            </div>
          </div>
        </FormSection>

        <FormSection title={t("finances.editRequisites.contactData")}>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label className="text-label text-sm">{t("finances.fields.contactPerson")}</Label>
              <Input
                value={form.contactPerson}
                onChange={(e) => handleChange("contactPerson", e.target.value)}
                className="border-input"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-label text-sm">{t("finances.fields.position")}</Label>
              <Input
                value={form.position}
                onChange={(e) => handleChange("position", e.target.value)}
                className="border-input"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-label text-sm">{t("auth.emailOrPhone")}</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                className="border-input"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-label text-sm">{t("finances.fields.phone")}</Label>
              <Input
                type="tel"
                value={form.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                className="border-input"
              />
            </div>
          </div>
        </FormSection>

        <FormSection title={t("finances.editRequisites.documents")}>
          <div className="flex flex-col gap-2">
            <Label className="text-label block text-sm">{t("campaign.uploadMaterials")}</Label>
            <div className="flex flex-col gap-3">
              {[0, 1].map((i) => (
                <UploadDropzone
                  key={i}
                  label={t("campaign.placeContentHere")}
                  sublabel={t("campaign.optCmdBrowse")}
                />
              ))}
            </div>
          </div>

          <div className="bg-muted/30 flex flex-col gap-2 rounded-lg p-4">
            <p className="text-label text-sm font-medium">
              {t("finances.editRequisites.docRequirements")}
            </p>
            <BulletList
              className="gap-1"
              items={[
                t("finances.editRequisites.docRequirementReadable"),
                t("finances.editRequisites.docRequirementReadable"),
                t("finances.editRequisites.docRequirementReadable"),
              ]}
            />
          </div>

          <div className="flex flex-col gap-3">
            <label className="flex cursor-pointer items-start gap-3">
              <div className="flex h-5 items-center">
                <Checkbox
                  checked={form.accuracyConfirmed}
                  onCheckedChange={(v) => handleChange("accuracyConfirmed", !!v)}
                />
              </div>
              <div className="flex flex-col">
                <p className="text-foreground text-sm font-medium">
                  {t("finances.editRequisites.confirmAccuracy")}
                </p>
                <p className="text-muted-foreground text-xs">
                  {t("finances.editRequisites.platformAgreement")}
                </p>
              </div>
            </label>
            <label className="flex cursor-pointer items-start gap-3">
              <div className="flex h-5 items-center">
                <Checkbox
                  checked={form.processingConfirmed}
                  onCheckedChange={(v) => handleChange("processingConfirmed", !!v)}
                />
              </div>
              <div className="flex flex-col">
                <p className="text-foreground text-sm font-medium">
                  {t("finances.editRequisites.confirmProcessing")}
                </p>
                <p className="text-muted-foreground text-xs">
                  {t("finances.editRequisites.platformAgreement")}
                </p>
              </div>
            </label>
          </div>
        </FormSection>

        <div className="border-border flex items-center gap-3 border-t pt-8">
          <Button
            variant="outline"
            className="border-input text-label hover:bg-muted/50 h-10 rounded-lg bg-white px-[18px] text-sm font-semibold shadow-sm"
            asChild
          >
            <Link to={ROUTES.Finances}>{t("common.cancel")}</Link>
          </Button>
          <Button
            variant="outline"
            className="border-input text-label hover:bg-muted/50 h-10 rounded-lg bg-white px-[18px] text-sm font-semibold shadow-sm"
          >
            {t("finances.editRequisites.saveDraft")}
          </Button>
          <Button
            className="bg-primary hover:bg-primary/90 h-10 flex-1 rounded-lg border-transparent px-[18px] text-sm font-semibold text-white shadow-sm"
            onClick={handleSubmit}
            disabled={!form.accuracyConfirmed || !form.processingConfirmed || isPending}
          >
            {t("finances.editRequisites.saveAndSend")}
          </Button>
        </div>
      </div>
    </FormPageLayout>
  );
}
