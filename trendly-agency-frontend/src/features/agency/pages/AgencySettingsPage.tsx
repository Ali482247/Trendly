import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, CheckCircle2, Download, Info } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { Checkbox } from "@/shared/ui/Checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/Dialog";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import { cn } from "@/shared/utils";
import { uploadFile } from "@/shared/api/file-upload";
import { getInitials } from "@/shared/utils/get-initials";
import {
  useAgencyQuery,
  useAgencyMembersQuery,
  useUpdateAgencyMutation,
} from "@/features/agency/api/queries";
import type { AgencyMemberDto, UserLookupDto } from "@/features/agency/api/endpoints";
import { agencyApi } from "@/features/agency/api/endpoints";
import { useQueryClient } from "@tanstack/react-query";
import { agencyKeys } from "@/features/agency/api/queries";
import { ROUTES } from "@/shared/constants";
import { ApiError } from "@/shared/types/api";

type Tab = "general" | "users" | "access";

const ACCESS_PERMISSIONS = [
  { key: "finances", titleKey: "agencySettings.access.finances", descKey: "agencySettings.access.financesDesc" },
  { key: "influencers", titleKey: "agencySettings.access.influencers", descKey: "agencySettings.access.influencersDesc" },
  { key: "campaigns", titleKey: "agencySettings.access.campaigns", descKey: "agencySettings.access.campaignsDesc" },
  { key: "analytics", titleKey: "agencySettings.access.analytics", descKey: "agencySettings.access.analyticsDesc" },
] as const;

type PermissionKey = (typeof ACCESS_PERMISSIONS)[number]["key"];

interface RequestAccessModalProps {
  member: AgencyMemberDto;
  onClose: () => void;
}

function RequestAccessModal({ member, onClose }: RequestAccessModalProps) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<Set<PermissionKey>>(
    new Set(["finances", "influencers", "campaigns", "analytics"])
  );
  const [comment, setComment] = useState("");

  function toggle(key: PermissionKey) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function handleSend() {
    toast.success(t("agencySettings.access.requestSent"));
    onClose();
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("agencySettings.access.requestTitle")}</DialogTitle>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {t("agencySettings.access.requestSubtitle", { name: member.fullName || member.email })}
          </p>
        </DialogHeader>

        <div className="flex items-center gap-3 py-2">
          <Avatar className="size-10 shrink-0">
            <AvatarImage src={member.avatarUrl ?? undefined} />
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
              {getInitials(member.fullName || member.email)}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-semibold text-foreground">{member.fullName || member.email}</p>
            <p className="text-xs text-muted-foreground">{member.email}</p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {ACCESS_PERMISSIONS.map((perm) => (
            <label key={perm.key} className="flex cursor-pointer gap-3">
              <Checkbox
                checked={selected.has(perm.key)}
                onCheckedChange={() => toggle(perm.key)}
                className="mt-0.5 shrink-0"
              />
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-semibold text-foreground">{t(perm.titleKey)}</span>
                <span className="text-xs text-muted-foreground leading-relaxed">{t(perm.descKey)}</span>
              </div>
            </label>
          ))}
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-foreground">
            {t("agencySettings.access.commentLabel")}
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={4}
            className="border-input bg-background placeholder:text-muted-foreground focus-visible:ring-ring w-full resize-none rounded-md border px-3 py-2 text-sm shadow-sm focus-visible:ring-1 focus-visible:outline-none"
          />
        </div>

        <div className="flex items-start gap-2 rounded-lg bg-blue-50 px-3 py-2.5 text-xs text-blue-700">
          <Info className="mt-0.5 size-4 shrink-0" />
          <span>{t("agencySettings.access.requestInfo")}</span>
        </div>

        <div className="flex gap-3 pt-1">
          <Button variant="outline" className="flex-1" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button
            className="flex-1 bg-[#009CDE] text-white hover:bg-[#007ab8]"
            onClick={handleSend}
            disabled={selected.size === 0}
          >
            {t("agencySettings.access.sendRequest")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function GeneralTab() {
  const { t } = useTranslation();
  const { data: agency, isLoading } = useAgencyQuery();
  const updateMutation = useUpdateAgencyMutation();

  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [logoFileId, setLogoFileId] = useState<string | null>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

  const [description, setDescription] = useState("");
  const [name, setName] = useState("");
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

  useEffect(() => {
    if (!agency) return;
    setDescription(agency.description ?? "");
    setName(agency.name ?? "");
    setWebsite(agency.website ?? "");
    setLegalName(agency.legalName ?? "");
    setInn(agency.inn ?? "");
    setKpp(agency.kpp ?? "");
    setOgrn(agency.ogrn ?? "");
    setLegalAddress(agency.legalAddress ?? "");
    setDirectorName(agency.directorName ?? "");
    setPhone(agency.phone ?? "");
    setBankAccount(agency.bankAccount ?? "");
    setCorrespondentAccount(agency.correspondentAccount ?? "");
    setBankName(agency.bankName ?? "");
    setBik(agency.bik ?? "");
    setLogoUrl(agency.logoUrl ?? null);
  }, [agency]);

  async function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingLogo(true);
    try {
      const result = await uploadFile(file);
      setLogoFileId(result.id);
      setLogoUrl(result.url ?? null);
    } catch {
      toast.error(t("agencySettings.general.logoUploadError"));
    } finally {
      setIsUploadingLogo(false);
      e.target.value = "";
    }
  }

  async function handleSave() {
    try {
      await updateMutation.mutateAsync({
        name: name || undefined,
        website: website || undefined,
        description: description || undefined,
        logoFileId: logoFileId ?? undefined,
        legalName: legalName || undefined,
        inn: inn || undefined,
        kpp: kpp || undefined,
        ogrn: ogrn || undefined,
        legalAddress: legalAddress || undefined,
        directorName: directorName || undefined,
        phone: phone || undefined,
        bankAccount: bankAccount || undefined,
        correspondentAccount: correspondentAccount || undefined,
        bankName: bankName || undefined,
        bik: bik || undefined,
      });
      toast.success(t("agencySettings.general.saveSuccess"));
    } catch {
      toast.error(t("agencySettings.general.saveError"));
    }
  }

  if (isLoading) {
    return <div className="py-12 text-center text-sm text-muted-foreground">{t("common.loading")}</div>;
  }

  return (
    <div className="flex flex-col gap-6">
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
          <label className="text-sm font-semibold text-foreground">{t("agencySettings.general.name")}</label>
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

      {/* Legal Address + Director */}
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
      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-foreground">{t("agencySettings.general.phone")}</label>
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="h-11" />
        </div>
      </div>

      {/* Bank Account + Correspondent */}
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

      {/* Bank Name + BIK */}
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

      {/* Buttons */}
      <div className="flex gap-3 pt-2">
        <Button
          className="bg-[#009CDE] text-white hover:bg-[#007ab8]"
          onClick={handleSave}
          disabled={updateMutation.isPending}
        >
          {t("agencySettings.general.save")}
        </Button>
        <Button variant="ghost" onClick={() => {
          if (agency) {
            setDescription(agency.description ?? "");
            setName(agency.name ?? "");
            setWebsite(agency.website ?? "");
            setLegalName(agency.legalName ?? "");
            setInn(agency.inn ?? "");
            setKpp(agency.kpp ?? "");
            setOgrn(agency.ogrn ?? "");
            setLegalAddress(agency.legalAddress ?? "");
            setDirectorName(agency.directorName ?? "");
            setPhone(agency.phone ?? "");
            setBankAccount(agency.bankAccount ?? "");
            setCorrespondentAccount(agency.correspondentAccount ?? "");
            setBankName(agency.bankName ?? "");
            setBik(agency.bik ?? "");
            setLogoUrl(agency.logoUrl ?? null);
            setLogoFileId(null);
          }
        }}>
          {t("agencySettings.general.cancel")}
        </Button>
      </div>
    </div>
  );
}

function InviteModal({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [contact, setContact] = useState("");
  const [lookedUp, setLookedUp] = useState<UserLookupDto | null>(null);
  const [isLooking, setIsLooking] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleChange(val: string) {
    setContact(val);
    setLookedUp(null);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    const email = val.trim();
    if (!email.includes("@")) return;
    debounceRef.current = setTimeout(async () => {
      setIsLooking(true);
      try {
        const user = await agencyApi.lookupUser(email);
        setLookedUp(user);
      } catch {
        setLookedUp(null);
      } finally {
        setIsLooking(false);
      }
    }, 500);
  }

  async function handleSend() {
    if (!contact.trim()) return;
    try {
      await agencyApi.invite(contact.trim());
      toast.success(t("agencySettings.users.inviteSent"));
      qc.invalidateQueries({ queryKey: agencyKeys.members() });
      onClose();
    } catch {
      toast.error(t("common.error", "Ошибка при отправке приглашения"));
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{t("agencySettings.users.inviteTitle")}</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-foreground">
            {t("agencySettings.users.inviteLabel")}
          </label>
          <Input
            placeholder={t("agencySettings.users.invitePlaceholder")}
            value={contact}
            onChange={(e) => handleChange(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            className="h-11"
            autoFocus
          />
          {isLooking && (
            <p className="text-xs text-muted-foreground">{t("common.loading")}</p>
          )}
          {lookedUp && (
            <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/20 p-3">
              <Avatar className="size-10 shrink-0">
                <AvatarImage src={lookedUp.avatarUrl ?? undefined} />
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                  {getInitials(lookedUp.name || lookedUp.email)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">
                  {lookedUp.companyName || lookedUp.name}
                </p>
                <p className="text-xs text-muted-foreground truncate">{lookedUp.email}</p>
                {lookedUp.isVerified && (
                  <div className="mt-0.5 flex items-center gap-1 text-xs text-green-600">
                    <CheckCircle2 className="size-3" />
                    {t("agencySettings.users.verified")}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        <Button
          className="w-full bg-[#009CDE] text-white hover:bg-[#007ab8]"
          onClick={handleSend}
          disabled={!contact.trim()}
        >
          {t("agencySettings.users.inviteSend")}
        </Button>
      </DialogContent>
    </Dialog>
  );
}

function UsersTab() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const { data: members = [], isLoading } = useAgencyMembersQuery();
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");

  async function handleInlineInvite() {
    if (!inviteEmail.trim()) return;
    try {
      await agencyApi.invite(inviteEmail.trim());
      toast.success(t("agencySettings.users.inviteSent"));
      setInviteEmail("");
      qc.invalidateQueries({ queryKey: agencyKeys.members() });
    } catch {
      toast.error(t("common.error", "Ошибка при отправке приглашения"));
      setInviteEmail("");
    }
  }

  async function handleDelete(member: AgencyMemberDto) {
    if (!member.userId) return;
    try {
      await agencyApi.removeMember(member.id);
      qc.invalidateQueries({ queryKey: agencyKeys.members() });
    } catch {
      toast.error(t("common.error", "Ошибка"));
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Invite card */}
      <div className="rounded-xl border border-border bg-white p-5">
        <p className="mb-3 text-sm font-bold text-foreground">{t("agencySettings.users.inviteCard")}</p>
        <div className="flex gap-3">
          <Input
            placeholder={t("agencySettings.users.invitePlaceholder")}
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && void handleInlineInvite()}
            className="h-11 flex-1"
          />
          <Button
            className="h-11 bg-[#009CDE] px-5 text-white hover:bg-[#007ab8]"
            onClick={() => void handleInlineInvite()}
            disabled={!inviteEmail.trim()}
          >
            {t("agencySettings.users.inviteSend")}
          </Button>
        </div>
      </div>

      {/* Members table or empty state */}
      {isLoading ? (
        <div className="py-8 text-center text-sm text-muted-foreground">{t("common.loading")}</div>
      ) : members.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <h2 className="text-xl font-bold text-foreground">{t("agencySettings.users.emptyTitle")}</h2>
          <p className="max-w-sm text-sm text-muted-foreground">{t("agencySettings.users.emptyDesc")}</p>
          <Button variant="outline" onClick={() => setShowInviteModal(true)}>
            {t("agencySettings.users.inviteFirst")}
          </Button>
        </div>
      ) : (
        <div className="rounded-xl border border-border overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30 text-left text-xs text-muted-foreground">
                <th className="px-4 py-3 font-medium">{t("agencySettings.users.colUser")}</th>
                <th className="px-4 py-3 font-medium">{t("agencySettings.users.colEmail")}</th>
                <th className="px-4 py-3 font-medium">{t("agencySettings.users.colRole")}</th>
                <th className="px-4 py-3 font-medium">{t("agencySettings.users.colRights")}</th>
                <th className="px-4 py-3 font-medium">{t("agencySettings.users.colStatus")}</th>
                <th className="px-4 py-3 font-medium">{t("agencySettings.users.colInvitedBy")}</th>
                <th className="px-4 py-3 font-medium">{t("agencySettings.users.colActions")}</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.id} className="border-b border-border last:border-0 hover:bg-muted/10">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar className="size-8 shrink-0">
                        <AvatarImage src={member.avatarUrl ?? undefined} />
                        <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                          {getInitials(member.fullName || member.email)}
                        </AvatarFallback>
                      </Avatar>
                      <p className="font-semibold text-foreground">{member.fullName || member.email}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground max-w-[140px] truncate">
                    {member.email}
                  </td>
                  <td className="px-4 py-3 text-foreground">{t(`agencySettings.users.role${member.role}`, member.role)}</td>
                  <td className="px-4 py-3 text-foreground">
                    {member.rights === "Full" ? t("agencySettings.users.rightsAll") : t("agencySettings.users.rightsPartial")}
                  </td>
                  <td className="px-4 py-3">
                    {member.status === "Active" ? (
                      <span className="text-[#009CDE] font-medium">{t("agencySettings.users.statusActive")}</span>
                    ) : (
                      <span className="text-muted-foreground">{t("agencySettings.users.statusInvited")}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground max-w-[110px] truncate">
                    {member.invitedByName ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">{t("agencySettings.users.edit")}</Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => void handleDelete(member)}
                      >
                        {t("agencySettings.users.delete")}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Rules info box */}
      <div className="rounded-xl border border-border bg-muted/20 p-4">
        <div className="flex items-start gap-2">
          <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <div>
            <p className="text-sm font-bold text-foreground">{t("agencySettings.users.rulesTitle")}</p>
            <ul className="mt-1.5 space-y-1 text-sm text-muted-foreground">
              <li>• {t("agencySettings.users.rule1")}</li>
              <li>• {t("agencySettings.users.rule2")}</li>
              <li>• {t("agencySettings.users.rule3")}</li>
            </ul>
          </div>
        </div>
      </div>

      {showInviteModal && <InviteModal onClose={() => setShowInviteModal(false)} />}
    </div>
  );
}

interface ShareAccessModalProps {
  member: AgencyMemberDto;
  onClose: () => void;
}

function ShareAccessModal({ member, onClose }: ShareAccessModalProps) {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [perms, setPerms] = useState({
    canManageFinances: member.canManageFinances,
    canManageInfluencers: member.canManageInfluencers,
    canManageCampaigns: member.canManageCampaigns,
    canViewAnalytics: member.canViewAnalytics,
  });

  async function handleConfirm() {
    try {
      await agencyApi.updatePermissions(member.id, perms);
      qc.invalidateQueries({ queryKey: agencyKeys.members() });
      toast.success(t("agencySettings.access.shareSaved"));
      onClose();
    } catch {
      toast.error(t("common.error", "Ошибка"));
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("agencySettings.access.shareTitle")}</DialogTitle>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {t("agencySettings.access.shareSubtitle", { name: member.fullName || member.email })}
          </p>
        </DialogHeader>

        <div className="flex items-center gap-3 py-1">
          <Avatar className="size-10 shrink-0">
            <AvatarImage src={member.avatarUrl ?? undefined} />
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
              {getInitials(member.fullName || member.email)}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-semibold text-foreground">{member.fullName || member.email}</p>
            <p className="text-xs text-muted-foreground">{member.email}</p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <label className="flex cursor-pointer gap-3">
            <Checkbox
              checked={perms.canManageFinances}
              onCheckedChange={(v) => setPerms((p) => ({ ...p, canManageFinances: !!v }))}
              className="mt-0.5 shrink-0"
            />
            <div>
              <p className="text-sm font-semibold text-foreground">{t("agencySettings.access.finances")}</p>
              <p className="text-xs text-muted-foreground">{t("agencySettings.access.financesDesc")}</p>
            </div>
          </label>
          <label className="flex cursor-pointer gap-3">
            <Checkbox
              checked={perms.canManageInfluencers}
              onCheckedChange={(v) => setPerms((p) => ({ ...p, canManageInfluencers: !!v }))}
              className="mt-0.5 shrink-0"
            />
            <div>
              <p className="text-sm font-semibold text-foreground">{t("agencySettings.access.influencers")}</p>
              <p className="text-xs text-muted-foreground">{t("agencySettings.access.influencersDesc")}</p>
            </div>
          </label>
          <label className="flex cursor-pointer gap-3">
            <Checkbox
              checked={perms.canManageCampaigns}
              onCheckedChange={(v) => setPerms((p) => ({ ...p, canManageCampaigns: !!v }))}
              className="mt-0.5 shrink-0"
            />
            <div>
              <p className="text-sm font-semibold text-foreground">{t("agencySettings.access.campaigns")}</p>
              <p className="text-xs text-muted-foreground">{t("agencySettings.access.campaignsDesc")}</p>
            </div>
          </label>
          <label className="flex cursor-pointer gap-3">
            <Checkbox
              checked={perms.canViewAnalytics}
              onCheckedChange={(v) => setPerms((p) => ({ ...p, canViewAnalytics: !!v }))}
              className="mt-0.5 shrink-0"
            />
            <div>
              <p className="text-sm font-semibold text-foreground">{t("agencySettings.access.analytics")}</p>
              <p className="text-xs text-muted-foreground">{t("agencySettings.access.analyticsDesc")}</p>
            </div>
          </label>
        </div>

        <div className="flex items-start gap-2 rounded-lg bg-blue-50 px-3 py-2.5 text-xs text-blue-700">
          <Info className="mt-0.5 size-4 shrink-0" />
          <span>{t("agencySettings.access.shareInfo")}</span>
        </div>

        <div className="flex gap-3 pt-1">
          <Button variant="outline" className="flex-1" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button
            className="flex-1 bg-[#009CDE] text-white hover:bg-[#007ab8]"
            onClick={() => void handleConfirm()}
          >
            {t("agencySettings.access.shareConfirm")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AccessTab() {
  const { t } = useTranslation();
  const { data: members = [], isLoading } = useAgencyMembersQuery();
  const [shareTarget, setShareTarget] = useState<AgencyMemberDto | null>(null);
  const [requestTarget, setRequestTarget] = useState<AgencyMemberDto | null>(null);

  return (
    <div className="flex flex-col gap-6">
      {/* Permission table */}
      {isLoading ? (
        <div className="py-8 text-center text-sm text-muted-foreground">{t("common.loading")}</div>
      ) : members.length === 0 ? (
        <div className="py-8 text-center text-sm text-muted-foreground">{t("agencySettings.users.emptyTitle")}</div>
      ) : (
        <div className="rounded-xl border border-border overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30 text-left text-xs text-muted-foreground">
                <th className="px-4 py-3 font-medium">{t("agencySettings.access.colMember")}</th>
                <th className="px-4 py-3 font-medium text-center">{t("agencySettings.access.finances")}</th>
                <th className="px-4 py-3 font-medium text-center">{t("agencySettings.access.influencers")}</th>
                <th className="px-4 py-3 font-medium text-center">{t("agencySettings.access.campaigns")}</th>
                <th className="px-4 py-3 font-medium text-center">{t("agencySettings.access.analytics")}</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.id} className="border-b border-border last:border-0 hover:bg-muted/10">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar className="size-8 shrink-0">
                        <AvatarImage src={member.avatarUrl ?? undefined} />
                        <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                          {getInitials(member.fullName || member.email)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold text-foreground leading-tight">{member.fullName || member.email}</p>
                        <p className="text-xs text-muted-foreground">{member.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Checkbox checked={member.canManageFinances} disabled />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Checkbox checked={member.canManageInfluencers} disabled />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Checkbox checked={member.canManageCampaigns} disabled />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Checkbox checked={member.canViewAnalytics} disabled />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      <Button variant="outline" size="sm" onClick={() => setShareTarget(member)}>
                        {t("agencySettings.access.share")}
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setRequestTarget(member)}>
                        {t("agencySettings.access.requestAccess")}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 2x2 description cards */}
      <div className="grid grid-cols-2 gap-4">
        {ACCESS_PERMISSIONS.map((perm) => (
          <div key={perm.key} className="rounded-xl border border-border bg-white p-4">
            <p className="text-sm font-bold text-foreground">{t(perm.titleKey)}</p>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{t(perm.descKey)}</p>
          </div>
        ))}
      </div>

      {/* Delegation info box */}
      <div className="rounded-xl border border-border bg-muted/20 p-4">
        <div className="flex items-start gap-2">
          <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
          <div>
            <p className="text-sm font-bold text-foreground">{t("agencySettings.access.howDelegationWorks")}</p>
            <ul className="mt-1.5 space-y-1 text-xs text-muted-foreground leading-relaxed">
              <li>• {t("agencySettings.access.howBullet1")}</li>
              <li>• {t("agencySettings.access.howBullet2")}</li>
              <li>• {t("agencySettings.access.howBullet3")}</li>
            </ul>
          </div>
        </div>
      </div>

      {shareTarget && <ShareAccessModal member={shareTarget} onClose={() => setShareTarget(null)} />}
      {requestTarget && <RequestAccessModal member={requestTarget} onClose={() => setRequestTarget(null)} />}
    </div>
  );
}

export function AgencySettingsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t("agencySettings.title"));
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>("general");
  const { isError, error } = useAgencyQuery();

  useEffect(() => {
    if (isError && error instanceof ApiError && error.isNotFound) {
      navigate(ROUTES.AgencySetup, { replace: true });
    }
  }, [isError, error, navigate]);

  const tabs: Array<{ key: Tab; label: string }> = [
    { key: "general", label: t("agencySettings.tabs.general") },
    { key: "users", label: t("agencySettings.tabs.users") },
    { key: "access", label: t("agencySettings.tabs.access") },
  ];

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
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "pb-3 text-sm font-medium transition border-b-2 -mb-px",
                activeTab === tab.key
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 max-w-3xl">
        {activeTab === "general" && <GeneralTab />}
        {activeTab === "users" && <UsersTab />}
        {activeTab === "access" && <AccessTab />}
      </div>
    </div>
  );
}
