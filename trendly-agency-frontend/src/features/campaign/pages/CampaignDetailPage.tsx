import React, { useEffect } from "react";
import { Link, useParams, useNavigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/ui/Button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/Tabs";
import { ROUTES } from "@/shared/constants";
import {
  useMyCampaignsQuery,
  usePublishCampaignMutation,
  useCancelCampaignMutation,
  useCompleteCampaignMutation,
} from "@/features/campaign/api/campaign-queries";
import { OverviewTab } from "@/features/campaign/tabs/OverviewTab";
import { InvitesTab } from "@/features/campaign/tabs/InvitesTab";
import { ContentTab } from "@/features/campaign/tabs/ContentTab";
import { AttributionTab } from "@/features/campaign/tabs/AttributionTab";
import { FinanceCampaignsTab } from "@/features/campaign/tabs/FinanceCampaignsTab";
import { ChatsTab } from "@/features/campaign/tabs/ChatsTab";
import { DisputesTab } from "@/features/campaign/tabs/DisputesTab";
import { PageLayout } from "@/shared/components/PageLayout";
import { CampaignStatus, type Campaign } from "@/features/campaign/types";
import type { ActiveCampaignRowDto } from "@/features/campaign/api/agency-campaigns";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/ui/AlertDialog";

const TABS = [
  { value: "overview", labelKey: "campaign.tabs.overview", fallback: "Overview" },
  { value: "invites", labelKey: "campaign.tabs.invites", fallback: "Invites" },
  { value: "content", labelKey: "campaign.tabs.content", fallback: "Content" },
  { value: "attribution", labelKey: "campaign.tabs.attribution", fallback: "Attribution" },
  { value: "finance", labelKey: "campaign.tabs.finance", fallback: "Finance" },
  { value: "chats", labelKey: "campaign.tabs.chats", fallback: "Chat" },
  { value: "disputes", labelKey: "campaign.tabs.disputes", fallback: "Disputes" },
] as const;

type CampaignDetailLocationState = {
  activeCampaign?: ActiveCampaignRowDto;
} | null;

function activeCampaignRowToCampaign(row: ActiveCampaignRowDto): Campaign {
  return {
    campaignId: row.campaignId,
    campaignName: row.campaignName,
    companyName: row.brandName ?? "",
    brandDescription: row.brandName ?? "",
    status: CampaignStatus.Active,
    goals: [],
    platforms: [],
    contentTypes: [],
    targetCountry: [],
    regions: [],
    audienceLanguage: [],
    niche: row.niche ? [row.niche] : [],
    minEr: row.engagement ?? null,
    keyTalkingPoints: [],
    draftDueDate: row.deadlineDate,
    postingDate: row.submissionDate,
  };
}

interface ActionWithConfirmationProps {
  title: string;
  description: string;
  onConfirm: () => void;
  trigger: React.ReactNode;
  cancelLabel: string;
  confirmLabel: string;
  destructive?: boolean;
}

const ActionWithConfirmation = ({
  title,
  description,
  onConfirm,
  trigger,
  cancelLabel,
  confirmLabel,
  destructive,
}: ActionWithConfirmationProps) => (
  <AlertDialog>
    <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        <AlertDialogDescription>{description}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>{cancelLabel}</AlertDialogCancel>
        <AlertDialogAction onClick={onConfirm} variant={destructive ? "destructive" : "default"}>
          {confirmLabel}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);

export function CampaignDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const { data: campaigns = [], isLoading, isError } = useMyCampaignsQuery();
  const publishMutation = usePublishCampaignMutation();
  const cancelMutation = useCancelCampaignMutation();
  const completeMutation = useCompleteCampaignMutation();
  const activeCampaign = (location.state as CampaignDetailLocationState)?.activeCampaign;
  const hasActiveCampaignFallback = Boolean(activeCampaign && activeCampaign.campaignId === id);
  const campaign =
    campaigns.find((c) => c.campaignId === id) ??
    (hasActiveCampaignFallback && activeCampaign ? activeCampaignRowToCampaign(activeCampaign) : undefined);

  useEffect(() => {
    if (isError && !hasActiveCampaignFallback) {
      toast.error(t("campaign.detail.loadFailed"));
      navigate(ROUTES.MyCampaigns);
    }
  }, [hasActiveCampaignFallback, isError, navigate, t]);

  if (isLoading && !campaign) {
    return (
      <div className="bg-background flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="text-primary size-12 animate-spin" />
          <p className="text-muted-foreground text-sm font-bold tracking-widest uppercase">
            {t("common.loading")}
          </p>
        </div>
      </div>
    );
  }

  if (isError && !campaign) return null;

  if (!campaign) {
    return (
      <div className="bg-background flex h-screen flex-col items-center justify-center gap-6 p-8 text-center">
        <AlertCircle className="text-destructive/20 size-16" />
        <div className="flex flex-col gap-2">
          <h2 className="text-foreground text-2xl leading-none font-bold">
            {t("campaign.detail.notFoundTitle")}
          </h2>
          <p className="text-muted-foreground mx-auto max-w-xs leading-relaxed">
            {t("campaign.detail.notFound")}
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link to={ROUTES.MyCampaigns}>
            <ArrowLeft className="size-4" />
            {t("campaign.detail.backToMyCampaigns")}
          </Link>
        </Button>
      </div>
    );
  }

  const shortId = campaign.campaignId ?? "-";
  const campaignId = campaign.campaignId ?? id;

  if (!campaignId) return null;

  const handlePublish = async () => {
    try {
      await publishMutation.mutateAsync(campaign);
      toast.success(t("campaign.detail.publishSuccess"));
    } catch {
      toast.error(t("campaign.detail.publishError"));
    }
  };

  const handleCancel = async () => {
    if (!campaignId) return;
    try {
      await cancelMutation.mutateAsync(campaignId);
      toast.success(t("campaign.detail.cancelSuccess"));
      navigate(ROUTES.MyCampaigns);
    } catch {
      toast.error(t("campaign.detail.cancelError"));
    }
  };

  const handleFinish = async () => {
    if (!campaignId) return;
    try {
      await completeMutation.mutateAsync(campaignId);
      toast.success(t("campaign.detail.finishSuccess"));
    } catch {
      toast.error(t("campaign.detail.finishError"));
    }
  };

  const cancelButton = (
    <ActionWithConfirmation
      title={t("campaign.detail.cancelTitle")}
      description={t("campaign.detail.cancelDescription")}
      onConfirm={handleCancel}
      cancelLabel={t("campaign.detail.keepCampaign")}
      confirmLabel={t("campaign.detail.cancelConfirm")}
      destructive
      trigger={
        <Button
          variant="outline"
          className="border-input text-label hover:bg-muted/50 h-10 rounded-lg bg-white px-[18px] text-sm font-semibold shadow-sm"
          disabled={cancelMutation.isPending}
        >
          {cancelMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
          {t("campaign.detail.cancel")}
        </Button>
      }
    />
  );

  const headerActions =
    campaign.status === CampaignStatus.Draft ? (
      <div className="flex items-center gap-3">
        {cancelButton}
        <ActionWithConfirmation
          title={t("campaign.detail.publishTitle")}
          description={t("campaign.detail.publishDescription")}
          onConfirm={handlePublish}
          cancelLabel={t("common.cancel")}
          confirmLabel={t("common.confirm")}
          trigger={
            <Button
              className="bg-primary hover:bg-primary/90 h-10 rounded-lg border-transparent px-[18px] text-sm font-semibold text-white shadow-sm"
              disabled={publishMutation.isPending}
            >
              {publishMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              {t("campaign.detail.publish")}
            </Button>
          }
        />
      </div>
    ) : campaign.status === CampaignStatus.Active ? (
      <div className="flex items-center gap-3">
        {cancelButton}
        <ActionWithConfirmation
          title={t("campaign.detail.finishTitle")}
          description={t("campaign.detail.finishDescription")}
          onConfirm={handleFinish}
          cancelLabel={t("common.cancel")}
          confirmLabel={t("common.confirm")}
          trigger={
            <Button
              className="bg-primary hover:bg-primary/90 h-10 rounded-lg border-transparent px-[18px] text-sm font-semibold text-white shadow-sm"
              disabled={completeMutation.isPending}
            >
              {completeMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              {t("campaign.detail.finish")}
            </Button>
          }
        />
      </div>
    ) : null;

  return (
    <Tabs defaultValue="overview" className="flex h-full flex-col overflow-hidden">
      <PageLayout
        title={campaign.campaignName}
        noPadding
        breadcrumbs={[
          { title: t("common.back"), href: ROUTES.MyCampaigns, isBack: true },
          { title: campaign.campaignName },
        ]}
        actions={headerActions}
        tabs={
          <TabsList variant="header">
            {TABS.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {t(tab.labelKey, tab.fallback)}
              </TabsTrigger>
            ))}
          </TabsList>
        }
        subtitle={
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <div className="flex items-center gap-1 text-base leading-6">
              <span className="text-muted-foreground">{t("campaign.detail.statusLabel")}</span>
              <span className="text-foreground font-medium capitalize">
                {campaign.status ? campaign.status.toLowerCase() : "Unknown"}
              </span>
            </div>
            <div className="flex items-center gap-1 text-base leading-6">
              <span className="text-muted-foreground">{t("campaign.detail.idLabel")}</span>
              <span className="text-foreground font-medium">#{shortId}</span>
            </div>
          </div>
        }
      >
        <div className="flex min-h-0 flex-1 flex-col">
          <TabsContent value="overview">
            <OverviewTab campaign={campaign} />
          </TabsContent>

          <TabsContent value="invites">
            <InvitesTab campaignId={campaignId} />
          </TabsContent>

          <TabsContent value="content" className="flex-1">
            <ContentTab campaignId={campaignId} />
          </TabsContent>

          <TabsContent value="attribution">
            <AttributionTab campaignId={campaignId} />
          </TabsContent>

          <TabsContent value="finance">
            <FinanceCampaignsTab campaignId={campaignId} campaign={campaign} />
          </TabsContent>

          <TabsContent value="chats" className="flex min-h-0 flex-1 flex-col">
            <ChatsTab campaignId={campaignId} />
          </TabsContent>

          <TabsContent value="disputes">
            <DisputesTab campaignId={campaignId} />
          </TabsContent>
        </div>
      </PageLayout>
    </Tabs>
  );
}
