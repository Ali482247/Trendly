import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import {
  Search,
  ImageIcon,
  Loader2,
  CheckCircle2,
  XCircle,
  RotateCcw,
  FileIcon,
  ExternalLink,
} from "lucide-react";
import { ROUTES } from "@/shared/constants";
import { getInitials } from "@/shared/utils/get-initials";
import { Input } from "@/shared/ui/Input";
import { Button } from "@/shared/ui/Button";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { Card } from "@/shared/ui/Card";
import { Tabs, TabsList, TabsTrigger } from "@/shared/ui/Tabs";
import { Textarea } from "@/shared/ui/Textarea";
import { Badge } from "@/shared/ui/Badge";
import { EmptyState, LoadingState } from "@/shared/components/EmptyState";
import { useApiErrorMessage } from "@/shared/api/error-messages";
import {
  useCampaignCollaboratorsQuery,
  useApplicationIterationsQuery,
  useApproveIterationMutation,
  useRequestRevisionMutation,
  useRejectIterationMutation,
} from "@/features/campaign/api/campaign-queries";
import type { CampaignCollaborator } from "@/features/campaign/api/campaign-endpoints";
import type { IterationDto, IterationStatus, ContentDto } from "@/shared/api/backend";

interface ContentTabProps {
  campaignId?: string;
}

export function ContentTab({ campaignId }: ContentTabProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);

  const { data: collaborators = [], isLoading } = useCampaignCollaboratorsQuery(campaignId ?? "");

  const filtered = useMemo(() => {
    if (!search) return collaborators;
    const q = search.toLowerCase();
    return collaborators.filter(
      (c) =>
        c.influencer.name.toLowerCase().includes(q) ||
        (c.influencer.username ?? "").toLowerCase().includes(q)
    );
  }, [collaborators, search]);

  useEffect(() => {
    if (!selectedAppId && collaborators.length > 0) {
      setSelectedAppId(collaborators[0].applicationId);
    }
    if (selectedAppId && !collaborators.some((c) => c.applicationId === selectedAppId)) {
      setSelectedAppId(collaborators[0]?.applicationId ?? null);
    }
  }, [collaborators, selectedAppId]);

  if (isLoading) {
    return <LoadingState />;
  }

  if (collaborators.length === 0) {
    return (
      <div className="px-8 py-4">
        <EmptyState
          icon={ImageIcon}
          title={t("campaign.content.noContentTitle")}
          description={t("campaign.content.noContentDesc")}
        />
      </div>
    );
  }

  const selected = collaborators.find((c) => c.applicationId === selectedAppId) ?? null;

  return (
    <div className="flex min-h-[600px] flex-1 overflow-hidden">
      <CollaboratorList
        collaborators={filtered}
        selectedId={selectedAppId}
        onSelect={setSelectedAppId}
        search={search}
        onSearchChange={setSearch}
      />
      <div className="flex flex-1 flex-col overflow-y-auto p-6">
        {selected ? (
          <CollaboratorIterations
            collaborator={selected}
            onOpenDispute={() => {
              const url = campaignId
                ? `${ROUTES.CreateDispute}?campaignId=${encodeURIComponent(campaignId)}`
                : ROUTES.CreateDispute;
              navigate(url);
            }}
          />
        ) : null}
      </div>
    </div>
  );
}

interface CollaboratorListProps {
  collaborators: CampaignCollaborator[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
}

function CollaboratorList({
  collaborators,
  selectedId,
  onSelect,
  search,
  onSearchChange,
}: CollaboratorListProps) {
  const { t } = useTranslation();

  return (
    <div className="border-border flex w-[280px] shrink-0 flex-col border-r">
      <div className="p-3">
        <div className="relative">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            placeholder={t("chat.searchPlaceholder")}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="border-border h-9 pl-9 text-sm"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {collaborators.map((c) => {
          const initials = getInitials(c.influencer.name || c.influencer.username || "?");
          const display = c.influencer.name || c.influencer.username || "—";
          const subline = c.influencer.username ? `@${c.influencer.username}` : null;
          return (
            <button
              key={c.applicationId}
              type="button"
              onClick={() => onSelect(c.applicationId)}
              className={`hover:bg-muted flex w-full items-center gap-3 px-4 py-3 text-left transition ${
                selectedId === c.applicationId ? "bg-muted" : ""
              }`}
            >
              <Avatar className="size-9 shrink-0">
                <AvatarImage src={c.influencer.avatarUrl} alt={display} />
                <AvatarFallback className="bg-muted text-muted-foreground text-xs">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-col">
                <div className="text-foreground truncate text-sm font-medium">{display}</div>
                {subline ? (
                  <div className="text-muted-foreground truncate text-xs">{subline}</div>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface CollaboratorIterationsProps {
  collaborator: CampaignCollaborator;
  onOpenDispute: () => void;
}

function CollaboratorIterations({ collaborator, onOpenDispute }: CollaboratorIterationsProps) {
  const { t } = useTranslation();
  const { applicationId, maxIterations } = collaborator;
  const { data: iterations = [], isLoading } = useApplicationIterationsQuery(applicationId);

  const [activeRound, setActiveRound] = useState<number | null>(null);

  useEffect(() => {
    if (iterations.length === 0) {
      setActiveRound(null);
      return;
    }
    const last = iterations[iterations.length - 1];
    setActiveRound((current) => {
      if (current && iterations.some((i) => i.round === current)) return current;
      return last.round;
    });
  }, [iterations]);

  if (isLoading) {
    return <LoadingState size="section" />;
  }

  if (iterations.length === 0) {
    return (
      <EmptyState
        icon={ImageIcon}
        title={t("campaign.content.noIterationsTitle", "No iterations yet")}
        description={t(
          "campaign.content.noIterationsDesc",
          "The influencer hasn't submitted anything yet."
        )}
        size="section"
      />
    );
  }

  const active =
    iterations.find((i) => i.round === activeRound) ?? iterations[iterations.length - 1];
  const limitReached = iterations.length >= maxIterations;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <Tabs value={String(active.round)} onValueChange={(value) => setActiveRound(Number(value))}>
          <TabsList variant="line">
            {iterations.map((i) => (
              <TabsTrigger key={i.id} value={String(i.round)}>
                {t("campaign.content.iterationN", { n: i.round })}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <IterationStatusBadge status={active.status} />
      </div>

      {limitReached && active.status !== "Approved" ? (
        <div className="flex flex-col gap-1">
          <p className="text-foreground text-sm font-semibold">
            {t("campaign.content.iterationLimitReached")}
          </p>
          <p className="text-muted-foreground text-sm">
            {t("campaign.content.iterationLimitDesc")}
          </p>
        </div>
      ) : null}

      <ContentGrid contents={active.contents} />

      {active.submissionNote ? (
        <div className="flex flex-col gap-1.5">
          <h3 className="text-foreground text-sm font-semibold">
            {t("campaign.content.submissionNote", "Influencer's note")}
          </h3>
          <p className="text-muted-foreground text-sm whitespace-pre-wrap">
            {active.submissionNote}
          </p>
        </div>
      ) : null}

      {active.feedbackNote ? (
        <div className="flex flex-col gap-1.5">
          <h3 className="text-foreground text-sm font-semibold">
            {t("campaign.content.feedbackNote", "Your feedback")}
          </h3>
          <p className="text-muted-foreground text-sm whitespace-pre-wrap">{active.feedbackNote}</p>
        </div>
      ) : null}

      <ReviewActions
        iteration={active}
        applicationId={applicationId}
        onOpenDispute={onOpenDispute}
      />
    </div>
  );
}

function ContentGrid({ contents }: { contents: ContentDto[] }) {
  const { t } = useTranslation();
  if (contents.length === 0) {
    return (
      <Card className="border-dashed py-12 text-center">
        <p className="text-muted-foreground text-sm">
          {t("campaign.content.noFilesInIteration", "No files attached to this iteration.")}
        </p>
      </Card>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {contents.map((c) => (
        <ContentCard key={c.id} content={c} />
      ))}
    </div>
  );
}

function ContentCard({ content }: { content: ContentDto }) {
  const { t } = useTranslation();
  const [imageBroken, setImageBroken] = useState(false);
  const url = content.fileUrl ?? undefined;
  const isImage = content.fileType === "Image" || (content.mimeType?.startsWith("image/") ?? false);
  const isVideo = content.fileType === "Video" || (content.mimeType?.startsWith("video/") ?? false);

  return (
    <Card className="overflow-hidden rounded-lg border shadow-none">
      <div className="bg-muted flex h-[200px] items-center justify-center">
        {isImage && !imageBroken && url ? (
          <img
            src={url}
            alt={content.fileName ?? ""}
            className="h-full w-full object-cover"
            onError={() => setImageBroken(true)}
          />
        ) : isVideo && url ? (
          <video src={url} className="h-full w-full object-cover" controls preload="metadata" />
        ) : (
          <FileIcon className="text-muted-foreground size-10" />
        )}
      </div>
      <div className="flex flex-col gap-2 p-3">
        {content.fileName ? (
          <p className="text-foreground truncate text-sm font-medium">{content.fileName}</p>
        ) : null}
        {content.caption ? (
          <p className="text-muted-foreground line-clamp-2 text-xs">{content.caption}</p>
        ) : null}
        <div className="flex items-center justify-between">
          {url ? (
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="text-primary inline-flex items-center gap-1 text-xs hover:underline"
            >
              <ExternalLink className="size-3" />
              {t("campaign.content.openFile", "Open file")}
            </a>
          ) : (
            <span />
          )}
          {content.publishedUrl ? (
            <a
              href={content.publishedUrl}
              target="_blank"
              rel="noreferrer"
              className="text-primary inline-flex items-center gap-1 text-xs hover:underline"
            >
              <ExternalLink className="size-3" />
              {t("campaign.content.published", "Published")}
            </a>
          ) : null}
        </div>
      </div>
    </Card>
  );
}

interface ReviewActionsProps {
  iteration: IterationDto;
  applicationId: string;
  onOpenDispute: () => void;
}

function ReviewActions({ iteration, applicationId, onOpenDispute }: ReviewActionsProps) {
  const { t } = useTranslation();
  const resolveError = useApiErrorMessage();
  const [feedback, setFeedback] = useState("");

  const approveMutation = useApproveIterationMutation(applicationId);
  const reviseMutation = useRequestRevisionMutation(applicationId);
  const rejectMutation = useRejectIterationMutation(applicationId);

  const isPending =
    approveMutation.isPending || reviseMutation.isPending || rejectMutation.isPending;
  const canReview = iteration.status === "Submitted";

  function handle(
    mutation:
      | ReturnType<typeof useApproveIterationMutation>
      | ReturnType<typeof useRequestRevisionMutation>
      | ReturnType<typeof useRejectIterationMutation>,
    successKey: string,
    requireFeedback: boolean
  ) {
    if (requireFeedback && !feedback.trim()) {
      toast.error(t("campaign.content.feedbackRequired", "Please add a feedback note."));
      return;
    }
    mutation.mutate(
      { iterationId: iteration.id, feedbackNote: feedback.trim() || undefined },
      {
        onSuccess: () => {
          toast.success(t(successKey));
          setFeedback("");
        },
        onError: (err) => toast.error(resolveError(err)),
      }
    );
  }

  if (!canReview) {
    return (
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" className="border-border" onClick={onOpenDispute}>
          {t("campaign.content.openDispute")}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <Textarea
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        placeholder={t(
          "campaign.content.feedbackPlaceholder",
          "Leave feedback for the influencer (optional for approval, required when requesting revision or rejecting)"
        )}
        rows={3}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="outline" size="sm" className="border-border" onClick={onOpenDispute}>
          {t("campaign.content.openDispute")}
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={() => handle(rejectMutation, "campaign.content.rejectSuccess", true)}
          >
            {rejectMutation.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <XCircle className="size-4" />
            )}
            {t("campaign.content.reject")}
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={() => handle(reviseMutation, "campaign.content.revisionSuccess", true)}
          >
            {reviseMutation.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <RotateCcw className="size-4" />
            )}
            {t("campaign.content.requestIteration")}
          </Button>
          <Button
            size="sm"
            className="bg-primary hover:bg-primary/90 text-white"
            disabled={isPending}
            onClick={() => handle(approveMutation, "campaign.content.acceptSuccess", false)}
          >
            {approveMutation.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <CheckCircle2 className="size-4" />
            )}
            {t("campaign.content.accept")}
          </Button>
        </div>
      </div>
    </div>
  );
}

function IterationStatusBadge({ status }: { status: IterationStatus }) {
  const { t } = useTranslation();
  const map: Record<
    IterationStatus,
    {
      label: string;
      variant: "default" | "secondary" | "success" | "warning" | "destructive" | "info";
    }
  > = {
    Draft: { label: t("campaign.content.statusDraft", "Draft"), variant: "secondary" },
    Submitted: { label: t("campaign.content.statusSubmitted", "Submitted"), variant: "info" },
    RevisionRequested: {
      label: t("campaign.content.statusRevisionRequested", "Revision requested"),
      variant: "warning",
    },
    Approved: { label: t("campaign.content.statusApproved", "Approved"), variant: "success" },
    Rejected: { label: t("campaign.content.statusRejected", "Rejected"), variant: "destructive" },
  };
  const meta = map[status];
  return <Badge variant={meta.variant}>{meta.label}</Badge>;
}
