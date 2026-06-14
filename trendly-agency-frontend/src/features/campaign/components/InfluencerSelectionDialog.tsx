import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Check, Search, X } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/shared/ui/Dialog";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { Label } from "@/shared/ui/Label";
import { Textarea } from "@/shared/ui/Textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { PlatformIcon } from "@/shared/components/PlatformIcon";
import { getInitials } from "@/shared/utils/get-initials";
import { ROUTES } from "@/shared/constants";
import type { CampaignDto } from "@/shared/api/backend";
import type { Influencer } from "@/features/influencer/types";
import { useApplyOnBehalfMutation } from "@/features/campaign/api/campaign-queries";
export interface FolderRef {
  id: string;
  name: string;
}

export interface InfluencerWithEligibility extends Influencer {
  eligible: boolean;
  ineligibleReason?: string;
}

interface InfluencerSelectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  campaign: CampaignDto;
  influencers: Influencer[];
  folders: FolderRef[];
  folderItems: { influencerProfileId: string; folderId: string }[];
}

function checkEligibility(
  influencer: Influencer,
  campaign: CampaignDto
): { eligible: boolean; reason?: string } {
  if (campaign.searchEngagementRate != null) {
    const minEr = Number(campaign.searchEngagementRate);
    if (influencer.engagement > 0 && influencer.engagement < minEr) {
      return { eligible: false, reason: "Не соответствует требованиям по охвату" };
    }
  }
  if (campaign.platforms && campaign.platforms.length > 0) {
    const hasMatch = influencer.platforms.some((p) =>
      campaign.platforms.map((cp) => cp.toLowerCase()).includes(p.toLowerCase())
    );
    if (!hasMatch && influencer.platforms.length > 0) {
      return { eligible: false, reason: "Несоответствующая платформа и тематика" };
    }
  }
  return { eligible: true };
}

type Step = "select" | "form" | "success";

export function InfluencerSelectionDialog({
  open,
  onOpenChange,
  campaign,
  influencers,
  folders,
  folderItems,
}: InfluencerSelectionDialogProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const applyMutation = useApplyOnBehalfMutation();

  const [step, setStep] = useState<Step>("select");
  const [activeTab, setActiveTab] = useState<"influencers" | "folders">("influencers");
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [searchText, setSearchText] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Step 2 form fields
  const [bid, setBid] = useState("");
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");
  const [comment, setComment] = useState("");
  const [portfolio, setPortfolio] = useState("");
  const [submittedApplication, setSubmittedApplication] = useState<{ influencer: Influencer; bid: string; dateStart: string; dateEnd: string } | null>(null);

  const influencersWithEligibility: InfluencerWithEligibility[] = useMemo(() => {
    return influencers.map((inf) => {
      const { eligible, reason } = checkEligibility(inf, campaign);
      return { ...inf, eligible, ineligibleReason: reason };
    });
  }, [influencers, campaign]);

  const filteredInfluencers = useMemo(() => {
    let list = influencersWithEligibility;
    if (activeTab === "folders" && activeFolderId !== null) {
      const folderProfileIds = new Set(
        folderItems.filter((fi) => fi.folderId === activeFolderId).map((fi) => fi.influencerProfileId)
      );
      list = list.filter((inf) => folderProfileIds.has(inf.id));
    }
    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      list = list.filter(
        (inf) =>
          inf.name.toLowerCase().includes(q) ||
          inf.username.toLowerCase().includes(q)
      );
    }
    return list;
  }, [influencersWithEligibility, activeTab, activeFolderId, folderItems, searchText]);

  const selectedInfluencer = influencers.find((inf) => selectedIds.has(inf.id)) ?? null;

  function handleReset() {
    setStep("select");
    setSelectedIds(new Set());
    setSearchText("");
    setBid("");
    setDateStart("");
    setDateEnd("");
    setComment("");
    setPortfolio("");
    setSubmittedApplication(null);
  }

  function handleOpenChange(v: boolean) {
    if (!v) handleReset();
    onOpenChange(v);
  }

  function toggleSelect(id: string) {
    const eligible = influencersWithEligibility.find((inf) => inf.id === id)?.eligible;
    if (!eligible) return;
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleSubmit() {
    if (!selectedInfluencer) return;
    if (comment.length < 100) {
      toast.error(t("discoverCampaign.apply.commentTooShort", "Комментарий должен быть не менее 100 символов"));
      return;
    }
    try {
      await applyMutation.mutateAsync({
        campaignId: campaign.id,
        influencerProfileId: selectedInfluencer.id,
        message: comment,
      });
      setSubmittedApplication({ influencer: selectedInfluencer, bid, dateStart, dateEnd });
      setStep("success");
    } catch {
      toast.error(t("discoverCampaign.apply.error", "Не удалось подать заявку"));
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[540px] max-h-[85vh] flex flex-col overflow-hidden p-0">
        {step === "select" && (
          <>
            <DialogHeader className="px-6 pt-6 pb-3">
              <DialogTitle className="text-lg font-semibold">
                {t("discoverCampaign.selectInfluencers.title", "Выбор инфлюенсеров")}
              </DialogTitle>
              <DialogDescription className="text-sm">
                {t(
                  "discoverCampaign.selectInfluencers.subtitle",
                  "Выберите инфлюенсеров или папку, от имени которых хотите подать заявку."
                )}
              </DialogDescription>
            </DialogHeader>

            <div className="px-6 pb-2">
              <div className="relative">
                <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                <Input
                  className="pl-9"
                  placeholder={t("discoverCampaign.selectInfluencers.search", "Name / @Nickname")}
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />
              </div>
            </div>

            <div className="flex border-b px-6">
              {(["influencers", "folders"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => { setActiveTab(tab); setActiveFolderId(null); }}
                  className={`pb-2 pr-4 text-sm font-medium transition-colors border-b-2 ${
                    activeTab === tab
                      ? "border-[#009CDE] text-[#009CDE]"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab === "influencers"
                    ? t("discoverCampaign.selectInfluencers.tabInfluencers", "Инфлюенсеры")
                    : t("discoverCampaign.selectInfluencers.tabFolders", "Папки")}
                </button>
              ))}
            </div>

            {activeTab === "folders" && (
              <div className="flex flex-wrap gap-2 px-6 pt-3">
                <button
                  type="button"
                  onClick={() => setActiveFolderId(null)}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    activeFolderId === null
                      ? "bg-[#009CDE] text-white"
                      : "border-border border text-foreground hover:bg-muted"
                  }`}
                >
                  {t("discoverCampaign.selectInfluencers.allInfluencers", "All influencers")}
                </button>
                {folders.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setActiveFolderId(f.id)}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      activeFolderId === f.id
                        ? "bg-[#009CDE] text-white"
                        : "border-border border text-foreground hover:bg-muted"
                    }`}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-2">
              {filteredInfluencers.length === 0 ? (
                <p className="text-muted-foreground py-8 text-center text-sm">
                  {t("discoverCampaign.selectInfluencers.noInfluencers", "Нет инфлюенсеров")}
                </p>
              ) : (
                <ul className="flex flex-col divide-y">
                  {filteredInfluencers.map((inf) => (
                    <li
                      key={inf.id}
                      onClick={() => toggleSelect(inf.id)}
                      className={`flex cursor-pointer items-center gap-3 py-3 transition-colors ${
                        inf.eligible ? "hover:bg-muted/50" : "cursor-default opacity-60"
                      } ${selectedIds.has(inf.id) ? "bg-blue-50/60" : ""}`}
                    >
                      <Avatar className="size-9 shrink-0">
                        <AvatarImage src={inf.avatarUrl} alt={inf.name} />
                        <AvatarFallback className="text-xs">{getInitials(inf.name)}</AvatarFallback>
                      </Avatar>
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="text-foreground text-sm font-medium">@{inf.username}</span>
                          {inf.platforms[0] && <PlatformIcon platform={inf.platforms[0]} />}
                        </div>
                        <div className="text-muted-foreground flex items-center gap-2 text-xs">
                          {inf.categories && inf.categories.length > 0 && (
                            <span>{inf.categories.join(", ")}</span>
                          )}
                          {inf.followers > 0 && (
                            <span>
                              👥 {inf.followers >= 1000 ? `${Math.round(inf.followers / 1000)}K` : inf.followers}
                            </span>
                          )}
                          {inf.engagement > 0 && (
                            <span>❤️ {(inf.engagement * 100).toFixed(1)}%</span>
                          )}
                        </div>
                        {!inf.eligible && inf.ineligibleReason && (
                          <span className="text-destructive text-[11px]">• {inf.ineligibleReason}</span>
                        )}
                      </div>
                      <span
                        className={`shrink-0 text-xs font-medium ${
                          inf.eligible ? "text-emerald-600" : "text-muted-foreground"
                        }`}
                      >
                        {inf.eligible
                          ? t("discoverCampaign.selectInfluencers.canApply", "Можно подать")
                          : t("discoverCampaign.selectInfluencers.unavailable", "Недоступно")}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-t px-6 py-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-muted-foreground text-xs">
                  {selectedIds.size === 0
                    ? t("discoverCampaign.selectInfluencers.selectAtLeastOne", "Для продолжения выберите хотя бы одного инфлюенсера.")
                    : t("discoverCampaign.selectInfluencers.selected", "Выбрано: {{count}}", { count: selectedIds.size })}
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleOpenChange(false)}>
                    {t("common.cancel", "Отмена")}
                  </Button>
                  <Button
                    size="sm"
                    className="bg-foreground hover:bg-foreground/90 text-background"
                    disabled={selectedIds.size === 0}
                    onClick={() => setStep("form")}
                  >
                    {t("common.continue", "Продолжить")}
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}

        {step === "form" && selectedInfluencer && (
          <>
            <DialogHeader className="px-6 pt-6 pb-3">
              <DialogTitle className="text-lg font-semibold">
                {t("discoverCampaign.selectInfluencers.title", "Выбор инфлюенсеров")}
              </DialogTitle>
            </DialogHeader>

            <div className="flex-1 overflow-y-auto">
              <div className="flex flex-col gap-4 px-6 pb-6">
                <div className="text-sm">
                  <p className="text-muted-foreground">
                    {t("discoverCampaign.apply.onBehalf", "От имени:")} <span className="text-foreground font-medium">@{selectedInfluencer.username}</span>
                  </p>
                  <p className="text-muted-foreground">
                    {t("discoverCampaign.apply.campaign", "Кампания:")} <span className="text-foreground font-medium">{campaign.name}</span>
                  </p>
                </div>

                <div className="border-border flex items-center gap-3 rounded-lg border p-3">
                  <Avatar className="size-10 shrink-0">
                    <AvatarImage src={selectedInfluencer.avatarUrl} alt={selectedInfluencer.name} />
                    <AvatarFallback className="text-xs">{getInitials(selectedInfluencer.name)}</AvatarFallback>
                  </Avatar>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-foreground text-sm font-medium">{selectedInfluencer.name}</span>
                    <div className="text-muted-foreground flex items-center gap-2 text-xs">
                      {selectedInfluencer.platforms.map((p) => (
                        <span key={p} className="flex items-center gap-1">
                          {selectedInfluencer.followers > 0 &&
                            `${Math.round(selectedInfluencer.followers / 1000)}K`} {p}
                        </span>
                      ))}
                    </div>
                    {selectedInfluencer.categories && selectedInfluencer.categories.length > 0 && (
                      <span className="text-muted-foreground bg-muted inline-block w-fit rounded px-1.5 py-0.5 text-[11px]">
                        {selectedInfluencer.categories[0]}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="apply-bid">
                    {t("discoverCampaign.apply.bid", "Ставка")} <span className="text-destructive">*</span>
                  </Label>
                  <div className="relative">
                    <span className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm">Т</span>
                    <Input
                      id="apply-bid"
                      type="number"
                      min={0}
                      className="pl-7"
                      placeholder={t("discoverCampaign.apply.bidPlaceholder", "Введите сумму")}
                      value={bid}
                      onChange={(e) => setBid(e.target.value)}
                    />
                  </div>
                  {campaign.budget && (
                    <p className="text-muted-foreground text-xs">
                      {t("discoverCampaign.apply.bidHint", "Рекомендуемая ставка для данной кампании: 150 000 – 250 000 Т")}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label>
                    {t("discoverCampaign.apply.dates", "Сроки")} <span className="text-destructive">*</span>
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      type="date"
                      placeholder={t("discoverCampaign.apply.startDate", "Начало (дд.мм.гггг)")}
                      value={dateStart}
                      onChange={(e) => setDateStart(e.target.value)}
                    />
                    <Input
                      type="date"
                      placeholder={t("discoverCampaign.apply.endDate", "Завершение (дд.мм.гггг)")}
                      value={dateEnd}
                      onChange={(e) => setDateEnd(e.target.value)}
                    />
                  </div>
                  <p className="text-muted-foreground text-xs">
                    {t("discoverCampaign.apply.datesHint", "Укажите возможные сроки выполнения кампании")}
                  </p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="apply-comment">
                    {t("discoverCampaign.apply.comment", "Комментарий для бренда")} <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="apply-comment"
                    className="min-h-[100px] resize-none"
                    placeholder={t("discoverCampaign.apply.commentPlaceholder", "Кратко опишите предложение и сильные стороны инфлюенсера")}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                  <p className={`text-xs ${comment.length < 100 && comment.length > 0 ? "text-destructive" : "text-muted-foreground"}`}>
                    {t("discoverCampaign.apply.commentMin", "Минимум 100 символов...")} ({comment.length}/100)
                  </p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="apply-portfolio">
                    {t("discoverCampaign.apply.portfolio", "Портфолио (ссылки)")}
                  </Label>
                  <Textarea
                    id="apply-portfolio"
                    className="min-h-[70px] resize-none"
                    placeholder={t("discoverCampaign.apply.portfolioPlaceholder", "Добавьте ссылки на примеры работ...")}
                    value={portfolio}
                    onChange={(e) => setPortfolio(e.target.value)}
                  />
                  <p className="text-muted-foreground text-xs">
                    {t("discoverCampaign.apply.portfolioHint", "Ссылки на успешные кампании повышают шансы на одобрение")}
                  </p>
                </div>

                <div className="rounded-lg bg-blue-50 p-3">
                  <p className="text-xs text-blue-700">
                    ℹ️ {t(
                      "discoverCampaign.apply.infoBox",
                      "Бренд получит вашу заявку и сможет принять, отклонить или задать вопросы в чате. Среднее время ответа бренда — 2-3 рабочих дня."
                    )}
                  </p>
                </div>

                {campaign.contentTypes && campaign.contentTypes.length > 0 && (
                  <div className="border-border flex flex-col gap-2 rounded-lg border p-3">
                    <p className="text-foreground text-sm font-semibold">
                      {t("discoverCampaign.apply.requirements", "Требования кампании")}
                    </p>
                    <div className="flex items-start justify-between text-xs">
                      <span className="text-muted-foreground">{t("discoverCampaign.apply.contentFormat", "Формат контента")}</span>
                      <div className="flex flex-wrap justify-end gap-1">
                        {campaign.contentTypes.map((ct) => (
                          <span key={ct} className="border-border rounded border px-1.5 py-0.5">{ct}</span>
                        ))}
                      </div>
                    </div>
                    {campaign.platforms && campaign.platforms.length > 0 && (
                      <div className="flex items-start justify-between text-xs">
                        <span className="text-muted-foreground">{t("discoverCampaign.apply.platforms", "Платформы")}</span>
                        <div className="flex flex-wrap justify-end gap-1">
                          {campaign.platforms.map((p) => (
                            <span key={p} className="border-border rounded border px-1.5 py-0.5">{p}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {campaign.budget && (
                      <div className="flex items-start justify-between text-xs">
                        <span className="text-muted-foreground">{t("discoverCampaign.apply.brandBudget", "Бюджет бренда")}</span>
                        <span className="font-medium">
                          {campaign.budget >= 1_000_000
                            ? `${(campaign.budget / 1_000_000).toFixed(0)}М – ${((campaign.budget * 2) / 1_000_000).toFixed(0)}М Т`
                            : `${campaign.budget.toLocaleString()} Т`}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {selectedInfluencer.followers > 0 && (
                  <div className="border-border flex flex-col gap-2 rounded-lg border p-3">
                    <p className="text-foreground text-sm font-semibold">
                      {t("discoverCampaign.apply.influencerStats", "Статистика инфлюенсера")}
                    </p>
                    {selectedInfluencer.platforms.map((platform) => (
                      <div key={platform} className="text-xs">
                        <p className="text-foreground font-medium capitalize">{platform}</p>
                        <div className="flex gap-4 pt-1">
                          <div>
                            <p className="text-muted-foreground">{t("influencer.followers", "Подписчики")}</p>
                            <p className="text-foreground font-bold">
                              {selectedInfluencer.followers >= 1000
                                ? `${Math.round(selectedInfluencer.followers / 1000)}K`
                                : selectedInfluencer.followers}
                            </p>
                          </div>
                          {selectedInfluencer.engagement > 0 && (
                            <div>
                              <p className="text-muted-foreground">Engagement</p>
                              <p className="text-foreground font-bold">{(selectedInfluencer.engagement * 100).toFixed(1)}%</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="border-t px-6 py-4 flex gap-2 justify-between">
              <Button variant="outline" size="sm" onClick={() => setStep("select")}>
                {t("common.back", "Назад")}
              </Button>
              <Button
                size="sm"
                className="bg-foreground hover:bg-foreground/90 text-background"
                disabled={!bid || !dateStart || !dateEnd || comment.length < 100 || applyMutation.isPending}
                onClick={handleSubmit}
              >
                {applyMutation.isPending
                  ? t("common.loading", "Загрузка...")
                  : t("discoverCampaign.apply.submit", "Подать заявку")}
              </Button>
            </div>
          </>
        )}

        {step === "success" && submittedApplication && (
          <div className="flex flex-col items-center gap-5 px-6 py-8 text-center">
            <div className="flex size-16 items-center justify-center rounded-full bg-[#009CDE]">
              <Check className="size-8 text-white" strokeWidth={3} />
            </div>

            <div className="flex flex-col gap-1">
              <h2 className="text-foreground text-xl font-bold">
                {t("discoverCampaign.success.title", "Заявка успешно отправлена!")}
              </h2>
              <p className="text-muted-foreground text-sm">
                {t("discoverCampaign.success.subtitle", "Ваша заявка отправлена бренду и находится на рассмотрении")}
              </p>
            </div>

            <div className="w-full rounded-lg border bg-white p-4 text-left text-sm flex flex-col gap-3">
              <p className="text-muted-foreground text-xs font-semibold uppercase tracking-wide">
                {t("discoverCampaign.success.details", "ДЕТАЛИ ЗАЯВКИ")}
              </p>
              <div className="flex items-center justify-between border-b pb-2">
                <span className="text-muted-foreground text-xs">{t("discoverCampaign.success.influencer", "Инфлюенсер")}</span>
                <div className="flex items-center gap-2">
                  <Avatar className="size-6 shrink-0">
                    <AvatarImage src={submittedApplication.influencer.avatarUrl} />
                    <AvatarFallback className="text-[10px]">{getInitials(submittedApplication.influencer.name)}</AvatarFallback>
                  </Avatar>
                  <span className="text-foreground font-medium">@{submittedApplication.influencer.username}</span>
                </div>
              </div>
              {submittedApplication.bid && (
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="text-muted-foreground text-xs">{t("discoverCampaign.success.proposedBid", "Предложенная ставка")}</span>
                  <span className="text-foreground font-bold">{Number(submittedApplication.bid).toLocaleString()} Т</span>
                </div>
              )}
              {submittedApplication.dateStart && submittedApplication.dateEnd && (
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="text-muted-foreground text-xs">{t("discoverCampaign.success.dates", "Сроки выполнения")}</span>
                  <span className="text-foreground text-sm">
                    {submittedApplication.dateStart} → {submittedApplication.dateEnd}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2">
                <span className="text-lg">🕐</span>
                <p className="text-muted-foreground text-xs">
                  {t("discoverCampaign.success.status", "Статус: На рассмотрении.")} {t("discoverCampaign.success.statusHint", "Бренд получит уведомление о вашей заявке. Среднее время ответа 2-3 рабочих дня.")}
                </p>
              </div>
            </div>

            <div className="w-full text-left">
              <p className="text-foreground mb-3 text-sm font-semibold">
                {t("discoverCampaign.success.whatNext", "ЧТО ДАЛЬШЕ?")}
              </p>
              <ol className="flex flex-col gap-2 text-xs">
                {[
                  { label: t("discoverCampaign.success.step1", "Бренд рассмотрит заявку"), hint: t("discoverCampaign.success.step1hint", "Изучит предложение, портфолио и статистику инфлюенсера") },
                  { label: t("discoverCampaign.success.step2", "Возможны уточняющие вопросы"), hint: t("discoverCampaign.success.step2hint", "Бренд может задать вопросы в чате") },
                  { label: t("discoverCampaign.success.step3", "Вы получите уведомление"), hint: t("discoverCampaign.success.step3hint", "О принятии, отклонении или изменении условий") },
                ].map((step, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="border-border flex size-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold">{i + 1}</span>
                    <div>
                      <p className="text-foreground font-medium">{step.label}</p>
                      <p className="text-muted-foreground">{step.hint}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <p className="text-muted-foreground text-xs bg-amber-50 rounded-lg px-3 py-2 w-full text-left">
              ⚠️ {t("discoverCampaign.success.notification", "Мы отправим вам уведомление на email и в личный кабинет, когда бренд изменит статус заявки")}
            </p>

            <div className="flex w-full gap-2">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => { handleOpenChange(false); navigate(ROUTES.DiscoverCampaigns); }}
              >
                {t("discoverCampaign.success.toCampaigns", "К списку кампаний")}
              </Button>
              <Button
                className="flex-1 bg-foreground hover:bg-foreground/90 text-background"
                onClick={() => { handleOpenChange(false); navigate(ROUTES.MyCampaigns); }}
              >
                {t("discoverCampaign.success.myApplications", "Мои заявки")}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
