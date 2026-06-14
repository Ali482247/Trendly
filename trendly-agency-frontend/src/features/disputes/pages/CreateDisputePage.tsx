import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Loader2, ArrowLeft } from "lucide-react";
import { Button } from "@/shared/ui/Button";
import { Label } from "@/shared/ui/Label";
import { Textarea } from "@/shared/ui/Textarea";
import { SearchableSelect } from "@/shared/ui/SearchableSelect";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/Select";
import { ROUTES, disputeDetailUrl } from "@/shared/constants";
import { UploadDropzone } from "@/shared/components/UploadDropzone";
import {
  useMyApplicationsForDisputeQuery,
  useOpenDisputeMutation,
  disputeReasonOptions,
} from "@/features/disputes/api/queries";
import { uploadFiles } from "@/shared/api/file-upload";
import type { DisputeReason } from "@/shared/api/backend";

export function CreateDisputePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const prefilledCampaignId = searchParams.get("campaignId") ?? "";
  const prefilledAppId = searchParams.get("applicationId") ?? "";

  const { data: applicationsPage, isLoading: appsLoading } = useMyApplicationsForDisputeQuery();
  const openDispute = useOpenDisputeMutation();
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [campaignId, setCampaignId] = useState(prefilledCampaignId);
  const [applicationId, setApplicationId] = useState(prefilledAppId);

  const eligibleApplications = useMemo(
    () =>
      (applicationsPage?.items ?? []).filter(
        (a) => a.status === "Accepted" || a.status === "Completed"
      ),
    [applicationsPage]
  );

  const campaignOptions = useMemo(() => {
    const seen = new Map<string, string>();
    eligibleApplications.forEach((a) => {
      if (!seen.has(a.campaignId)) {
        seen.set(a.campaignId, a.campaignName ?? a.campaignId);
      }
    });
    return Array.from(seen.entries()).map(([value, label]) => ({ value, label }));
  }, [eligibleApplications]);

  const applicationOptionsForCampaign = useMemo(() => {
    if (!campaignId) return [];
    return eligibleApplications
      .filter((a) => a.campaignId === campaignId)
      .map((a) => ({
        value: a.id,
        label: a.influencerFullName ?? a.influencerHandle ?? a.id,
      }));
  }, [eligibleApplications, campaignId]);

  useEffect(() => {
    if (campaignId && applicationId) {
      const stillValid = applicationOptionsForCampaign.some((o) => o.value === applicationId);
      if (!stillValid) setApplicationId("");
    }
  }, [campaignId, applicationId, applicationOptionsForCampaign]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNext = async () => {
    if (!reason) {
      toast.error(t("disputes.reasons.other"));
      return;
    }
    setIsSubmitting(true);
    try {
      let fileIds: string[] | undefined;
      if (pendingFiles.length > 0) {
        const uploaded = await uploadFiles(pendingFiles);
        fileIds = uploaded.map((u) => u.id);
      }
      const appId = applicationId || applicationOptionsForCampaign[0]?.value;
      if (!appId) {
        toast.error(t("disputes.noApplications"));
        setIsSubmitting(false);
        return;
      }
      const dispute = await openDispute.mutateAsync({
        applicationId: appId,
        reason: reason as DisputeReason,
        details: details || undefined,
        fileIds,
      });
      toast.success(t("disputes.createSuccess"));
      navigate(disputeDetailUrl(dispute.id));
    } catch (err) {
      toast.error((err as { message?: string }).message ?? t("disputes.createError"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const noEligible = !appsLoading && eligibleApplications.length === 0;

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="mx-auto max-w-2xl px-4 py-6">
        <Link
          to={ROUTES.Disputes}
          className="text-muted-foreground hover:text-foreground mb-6 inline-flex items-center gap-2 text-sm"
        >
          <ArrowLeft className="size-4" />
          {t("common.back")}
        </Link>

        <h1 className="text-foreground mb-6 text-2xl font-bold">
          {t("disputes.createTitle")}
        </h1>

        <div className="border-border overflow-hidden rounded-xl border bg-white shadow-sm">
          <div className="flex flex-col gap-6 p-6">
            <h2 className="text-foreground text-lg font-bold">{t("disputes.detail.title")}</h2>

            <div className="flex flex-col gap-1.5">
              <Label className="text-label text-sm font-medium">
                {t("disputes.reason")} <span className="text-destructive">*</span>
              </Label>
              <Select value={reason} onValueChange={setReason}>
                <SelectTrigger className="border-input w-full">
                  <SelectValue placeholder={t("disputes.selectReason")} />
                </SelectTrigger>
                <SelectContent>
                  {disputeReasonOptions.map(({ value, labelKey }) => (
                    <SelectItem key={value} value={value}>
                      {t(labelKey)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {(campaignOptions.length > 0 || prefilledCampaignId) && (
              <div className="flex flex-col gap-1.5">
                <Label className="text-label text-sm font-medium">
                  {t("disputes.selectCampaign")}
                </Label>
                <SearchableSelect
                  value={campaignId || undefined}
                  onChange={(v) => setCampaignId(v ?? "")}
                  placeholder={
                    noEligible
                      ? t("disputes.noApplications")
                      : t("disputes.selectCampaign")
                  }
                  searchPlaceholder={t("common.search", { defaultValue: "Search..." })}
                  emptyMessage={t("disputes.noApplications")}
                  disabled={appsLoading || noEligible || Boolean(prefilledCampaignId)}
                  loading={appsLoading}
                  clearable={!prefilledCampaignId}
                  options={campaignOptions}
                />
              </div>
            )}

            {campaignId && applicationOptionsForCampaign.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <Label className="text-label text-sm font-medium">
                  {t("disputes.selectInfluencer")}
                </Label>
                <SearchableSelect
                  value={applicationId || undefined}
                  onChange={(v) => setApplicationId(v ?? "")}
                  placeholder={t("disputes.selectInfluencer")}
                  searchPlaceholder={t("common.search", { defaultValue: "Search..." })}
                  emptyMessage={t("disputes.noInfluencersForCampaign")}
                  clearable
                  options={applicationOptionsForCampaign}
                />
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <Label className="text-label text-sm font-medium">Description</Label>
              <Textarea
                placeholder={t("common.typeMessagePlaceholder")}
                value={details}
                rows={5}
                onChange={(e) => setDetails(e.target.value)}
                className="min-h-[120px] text-sm"
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label className="text-label text-sm font-medium">
                {t("disputes.detail.uploadFiles")}
              </Label>
              <UploadDropzone
                label={t("campaign.placeContentHere")}
                sublabel={t("campaign.optCmdBrowse")}
                onFilesSelected={setPendingFiles}
              />
            </div>

            <div className="bg-muted/30 rounded-lg p-4">
              <p className="text-foreground mb-3 text-sm font-semibold">
                {t("disputes.detail.info")}
              </p>
              <ul className="flex flex-col gap-2">
                {[
                  t("disputes.create.bullet2"),
                  t("disputes.create.bullet3"),
                  t("disputes.create.bullet4"),
                ].map((bullet, i) => (
                  <li key={i} className="text-muted-foreground flex items-start gap-2 text-sm">
                    <span className="text-primary mt-1 shrink-0">•</span>
                    {bullet}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-border flex items-center justify-between border-t bg-white px-6 py-5">
            <Button variant="outline" asChild disabled={isSubmitting}>
              <Link to={ROUTES.Disputes}>{t("common.cancel")}</Link>
            </Button>
            <Button
              type="button"
              disabled={isSubmitting || openDispute.isPending || !reason}
              className="bg-foreground text-background hover:bg-foreground/90 flex items-center gap-2 px-8"
              onClick={handleNext}
            >
              {(isSubmitting || openDispute.isPending) && (
                <Loader2 className="size-4 animate-spin" />
              )}
              {t("common.next")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
