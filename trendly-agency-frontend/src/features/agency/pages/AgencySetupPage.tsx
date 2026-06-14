import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { ROUTES } from "@/shared/constants";
import { createAgency } from "@/features/agency/api/endpoints";
import { uploadFile } from "@/shared/api/file-upload";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import { cn } from "@/shared/utils";

export function AgencySetupPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoFileId, setLogoFileId] = useState<string | null>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [website, setWebsite] = useState("");
  const [legalName, setLegalName] = useState("");
  const [inn, setInn] = useState("");
  const [kpp, setKpp] = useState("");
  const [ogrn, setOgrn] = useState("");
  const [legalAddress, setLegalAddress] = useState("");
  const [directorName, setDirectorName] = useState("");
  const [phone, setPhone] = useState("");
  const [bankAccount, setBankAccount] = useState("");
  const [correspondentAccount, setCorrespondentAccount] = useState("");
  const [bankName, setBankName] = useState("");
  const [bik, setBik] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useDocumentTitle(t("agencySetup.title", "Создание агентства"));

  async function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingLogo(true);
    try {
      const uploaded = await uploadFile(file);
      setLogoFileId(uploaded.id);
      setLogoUrl(uploaded.url ?? URL.createObjectURL(file));
    } catch {
      setLogoUrl(URL.createObjectURL(file));
    } finally {
      setIsUploadingLogo(false);
    }
  }

  async function handleSubmit() {
    if (!name.trim()) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await createAgency({
        name: name.trim(),
        description: description.trim() || undefined,
        website: website.trim() || undefined,
        logoFileId: logoFileId ?? undefined,
        legalName: legalName.trim() || undefined,
        inn: inn.trim() || undefined,
        kpp: kpp.trim() || undefined,
        ogrn: ogrn.trim() || undefined,
        legalAddress: legalAddress.trim() || undefined,
        directorName: directorName.trim() || undefined,
        phone: phone.trim() || undefined,
        bankAccount: bankAccount.trim() || undefined,
        correspondentAccount: correspondentAccount.trim() || undefined,
        bankName: bankName.trim() || undefined,
        bik: bik.trim() || undefined,
      });
      navigate(ROUTES.AgencySettings, { replace: true });
    } catch {
      setError(t("agencySetup.error", "Не удалось создать агентство. Попробуйте ещё раз."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="h-full overflow-y-auto px-8 py-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition"
      >
        <ArrowLeft className="size-4" />
        {t("common.back")}
      </button>

      <h1 className="text-3xl font-bold text-foreground">{t("agencySettings.profileTitle")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t("agencySettings.profileSubtitle")}</p>

      {/* Tabs */}
      <div className="mt-6 border-b border-border">
        <div className="flex gap-6">
          {[
            { key: "general", label: t("agencySettings.tabs.general"), active: true },
            { key: "users", label: t("agencySettings.tabs.users"), active: false },
            { key: "access", label: t("agencySettings.tabs.access"), active: false },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                if (!tab.active) {
                  toast.info(t("agencySetup.tabsDisabledHint", "Сначала заполните и сохраните данные агентства"));
                }
              }}
              className={cn(
                "pb-3 text-sm font-medium transition border-b-2 -mb-px",
                tab.active
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground/50 hover:text-muted-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 max-w-3xl flex flex-col gap-6">
        {/* Logo */}
        <div className="flex items-center gap-4">
          <label className="relative cursor-pointer">
            <div className="flex size-16 items-center justify-center rounded-full border-2 border-dashed border-border bg-muted/30 overflow-hidden hover:border-primary/50 transition">
              {logoUrl ? (
                <img src={logoUrl} alt="logo" className="h-full w-full object-cover" />
              ) : (
                <Download className="size-6 text-muted-foreground" />
              )}
            </div>
            <input
              type="file"
              accept="image/jpeg,image/png"
              className="hidden"
              onChange={handleLogoChange}
              disabled={isUploadingLogo}
            />
          </label>
          <div>
            <p className="text-sm font-semibold text-foreground">{t("agencySettings.general.logo")}</p>
            <p className="text-xs text-muted-foreground">{t("agencySettings.general.logoHint")}</p>
          </div>
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-foreground">{t("agencySettings.general.description")}</label>
          <Input value={description} onChange={(e) => setDescription(e.target.value)} className="h-11" />
        </div>

        {/* Name + Website */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground">
              {t("agencySettings.general.name")} <span className="text-destructive">*</span>
            </label>
            <Input value={name} onChange={(e) => setName(e.target.value)} className="h-11" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground">{t("agencySettings.general.website")}</label>
            <Input value={website} onChange={(e) => setWebsite(e.target.value)} className="h-11" />
          </div>
        </div>

        {/* LegalName + INN */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground">{t("agencySettings.general.legalName")}</label>
            <Input value={legalName} onChange={(e) => setLegalName(e.target.value)} className="h-11" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground">{t("agencySettings.general.inn")}</label>
            <Input value={inn} onChange={(e) => setInn(e.target.value)} className="h-11" />
          </div>
        </div>

        {/* KPP + OGRN */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground">{t("agencySettings.general.kpp")}</label>
            <Input value={kpp} onChange={(e) => setKpp(e.target.value)} className="h-11" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground">{t("agencySettings.general.ogrn")}</label>
            <Input value={ogrn} onChange={(e) => setOgrn(e.target.value)} className="h-11" />
          </div>
        </div>

        {/* LegalAddress + DirectorName */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground">{t("agencySettings.general.legalAddress")}</label>
            <Input value={legalAddress} onChange={(e) => setLegalAddress(e.target.value)} className="h-11" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground">{t("agencySettings.general.directorName")}</label>
            <Input value={directorName} onChange={(e) => setDirectorName(e.target.value)} className="h-11" />
          </div>
        </div>

        {/* Phone */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-foreground">{t("agencySettings.general.phone")}</label>
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="h-11 max-w-[calc(50%-0.5rem)]" />
        </div>

        {/* BankAccount + CorrespondentAccount */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground">{t("agencySettings.general.bankAccount")}</label>
            <Input value={bankAccount} onChange={(e) => setBankAccount(e.target.value)} className="h-11" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground">{t("agencySettings.general.correspondentAccount")}</label>
            <Input value={correspondentAccount} onChange={(e) => setCorrespondentAccount(e.target.value)} className="h-11" />
          </div>
        </div>

        {/* BankName + BIK */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground">{t("agencySettings.general.bankName")}</label>
            <Input value={bankName} onChange={(e) => setBankName(e.target.value)} className="h-11" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-foreground">{t("agencySettings.general.bik")}</label>
            <Input value={bik} onChange={(e) => setBik(e.target.value)} className="h-11" />
          </div>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        {/* Actions */}
        <div className="flex gap-3">
          <Button
            className="bg-[#009CDE] text-white hover:bg-[#007ab8]"
            disabled={!name.trim() || isSubmitting}
            onClick={handleSubmit}
          >
            {isSubmitting ? t("common.loading") : t("agencySetup.continue", "Продолжить")}
          </Button>
          <Button variant="outline" onClick={() => navigate(-1)}>
            {t("agencySettings.general.cancel")}
          </Button>
        </div>
      </div>
    </div>
  );
}
