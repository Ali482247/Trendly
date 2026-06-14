import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Send, Loader2, Paperclip, X, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { Skeleton } from "@/shared/ui/Skeleton";
import { PageLayout } from "@/shared/components/PageLayout";
import { FileDownloadLink } from "@/shared/components/FileDownloadLink";
import {
  useDisputeQuery,
  useDisputeChatMessagesQuery,
  useSendDisputeMessageMutation,
} from "@/features/disputes/api/queries";
import { uploadFiles } from "@/shared/api/file-upload";
import { ROUTES, campaignDetailUrl } from "@/shared/constants";
import { applicationApi } from "@/shared/api/backend";
import { useCurrentUserQuery } from "@/shared/hooks/useCurrentUser";
import { getInitials } from "@/shared/utils/get-initials";
import { cn } from "@/shared/utils";
import type { ChatMessageDto, DisputeStatus } from "@/shared/api/backend";

function statusBadgeClass(status: DisputeStatus): string {
  switch (status) {
    case "Open":
    case "UnderReview":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "ResolvedForInitiator":
    case "ResolvedForRespondent":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Cancelled":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-gray-50 text-gray-500 border-gray-200";
  }
}

function reasonKey(reason: string): string {
  if (!reason) return "other";
  return reason.charAt(0).toLowerCase() + reason.slice(1);
}

export function DisputeDetailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const disputeId = id ?? "";

  const { data: dispute, isLoading } = useDisputeQuery(disputeId);
  const chatId = dispute?.chatId ?? null;
  const { data: chatPage } = useDisputeChatMessagesQuery(chatId, 1, 100);
  const sendMessage = useSendDisputeMessageMutation(chatId);
  const { data: currentUser } = useCurrentUserQuery();
  const myUserId = currentUser?.id ?? null;

  const { data: application } = useQuery({
    queryKey: ["application", "for-dispute", dispute?.applicationId ?? "none"],
    queryFn: () => applicationApi.get(dispute!.applicationId),
    enabled: Boolean(dispute?.applicationId),
  });

  const [message, setMessage] = useState("");
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messageListRef = useRef<HTMLDivElement>(null);

  const messages = useMemo<ChatMessageDto[]>(() => chatPage?.items ?? [], [chatPage]);

  useEffect(() => {
    messageListRef.current?.scrollTo({ top: messageListRef.current.scrollHeight });
  }, [messages.length]);

  const handleSend = async () => {
    if (!chatId) return;
    const trimmed = message.trim();
    if (!trimmed && pendingFiles.length === 0) return;

    let fileIds: string[] | undefined;
    if (pendingFiles.length > 0) {
      try {
        setUploading(true);
        const uploaded = await uploadFiles(pendingFiles);
        fileIds = uploaded.map((u) => u.id);
      } catch (err) {
        toast.error((err as { message?: string }).message ?? t("disputes.uploadFailed"));
        setUploading(false);
        return;
      } finally {
        setUploading(false);
      }
    }

    sendMessage.mutate(
      { body: trimmed, fileIds },
      {
        onSuccess: () => {
          setMessage("");
          setPendingFiles([]);
        },
        onError: (err) =>
          toast.error((err as { message?: string }).message ?? t("disputes.sendError")),
      }
    );
  };

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    setPendingFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
    e.target.value = "";
  };

  const removePending = (idx: number) => {
    setPendingFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  if (isLoading || !dispute) {
    return (
      <PageLayout title={t("disputes.detail.title")}>
        <DisputeDetailSkeleton />
      </PageLayout>
    );
  }

  const reasonLabel = t(`disputes.reasons.${reasonKey(dispute.reason)}`, dispute.reason);
  const counterpartName = application?.influencerFullName ?? application?.influencerHandle ?? "—";
  const counterpartHandle = application?.influencerHandle
    ? `@${application.influencerHandle}`
    : null;
  const isInitiator = myUserId === dispute.initiatorUserId;
  const initiatorRole = isInitiator ? t("disputes.detail.you") : t("disputes.detail.counterparty");

  return (
    <PageLayout
      title={t("disputes.detail.title")}
      breadcrumbs={[
        { title: t("sidebar.disputes"), href: ROUTES.Disputes },
        { title: reasonLabel },
      ]}
      fullHeight
    >
      <div className="flex min-h-0 flex-1 flex-col gap-6 lg:flex-row">
        <div className="flex min-h-0 flex-1 flex-col gap-4">
          <section className="border-border flex shrink-0 flex-col gap-4 rounded-xl border bg-white p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex size-10 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  <AlertTriangle className="size-5" />
                </span>
                <div className="flex flex-col gap-1">
                  <h2 className="text-foreground text-lg font-semibold">{reasonLabel}</h2>
                  <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <span>
                      {t("common.created")}:{" "}
                      <span className="text-foreground">
                        {format(new Date(dispute.createdAt), "dd.MM.yyyy HH:mm")}
                      </span>
                    </span>
                    <span aria-hidden>·</span>
                    <span>
                      {t("common.updated")}:{" "}
                      <span className="text-foreground">
                        {format(new Date(dispute.updatedAt), "dd.MM.yyyy HH:mm")}
                      </span>
                    </span>
                    {dispute.resolvedAt ? (
                      <>
                        <span aria-hidden>·</span>
                        <span>
                          {t("disputes.detail.resolvedAt")}:{" "}
                          <span className="text-foreground">
                            {format(new Date(dispute.resolvedAt), "dd.MM.yyyy HH:mm")}
                          </span>
                        </span>
                      </>
                    ) : null}
                  </div>
                </div>
              </div>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-medium ${statusBadgeClass(dispute.status)}`}
              >
                {t(`disputes.status.${dispute.status}`)}
              </span>
            </div>

            {dispute.details ? (
              <div className="bg-muted/40 rounded-lg p-4">
                <h3 className="text-foreground text-xs font-semibold tracking-wide uppercase">
                  {t("disputes.detail.disputeDescription")}
                </h3>
                <p className="text-foreground mt-2 text-sm leading-relaxed whitespace-pre-wrap">
                  {dispute.details}
                </p>
              </div>
            ) : null}

            {dispute.resolutionNote ? (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4">
                <h3 className="text-xs font-semibold tracking-wide text-emerald-900 uppercase">
                  {t("disputes.detail.resolutionNote")}
                </h3>
                <p className="mt-2 text-sm whitespace-pre-wrap text-emerald-900/90">
                  {dispute.resolutionNote}
                </p>
              </div>
            ) : null}
          </section>

          <section className="border-border flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border bg-white">
            <div className="border-border flex shrink-0 items-center justify-between border-b px-6 py-4">
              <h3 className="text-foreground text-base font-semibold">
                {t("disputes.detail.chatTitle")}
              </h3>
              {!chatId ? (
                <span className="text-muted-foreground text-xs">
                  {t("disputes.detail.chatUnavailable")}
                </span>
              ) : null}
            </div>
            <div
              ref={messageListRef}
              className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6"
            >
              {messages.length === 0 ? (
                <p className="text-muted-foreground text-center text-sm">
                  {t("disputes.detail.chatEmpty")}
                </p>
              ) : (
                messages.map((m) => <DisputeMessage key={m.id} msg={m} myUserId={myUserId} />)
              )}
            </div>

            <div className="border-border flex shrink-0 flex-col gap-2 border-t bg-white p-3">
              {pendingFiles.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {pendingFiles.map((f, i) => (
                    <div
                      key={`${f.name}-${i}`}
                      className="border-border bg-muted/30 inline-flex items-center gap-2 rounded-md border px-2 py-1 text-xs"
                    >
                      <span className="max-w-[160px] truncate">{f.name}</span>
                      <button
                        type="button"
                        onClick={() => removePending(i)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X className="size-3" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={onFileInputChange}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-foreground size-10 shrink-0"
                  disabled={!chatId || uploading}
                  onClick={() => fileInputRef.current?.click()}
                  aria-label={t("chat.attach")}
                >
                  <Paperclip className="size-5" />
                </Button>
                <Input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t("chat.message")}
                  disabled={!chatId || sendMessage.isPending || uploading}
                  className="border-border h-10 flex-1 text-sm"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void handleSend();
                    }
                  }}
                />
                <Button
                  type="button"
                  size="sm"
                  className="h-10 shrink-0 px-4"
                  onClick={handleSend}
                  disabled={
                    !chatId ||
                    sendMessage.isPending ||
                    uploading ||
                    (!message.trim() && pendingFiles.length === 0)
                  }
                >
                  {sendMessage.isPending || uploading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Send className="size-4" />
                  )}
                  {t("chat.send")}
                </Button>
              </div>
            </div>
          </section>
        </div>

        <aside className="flex w-full flex-col gap-4 lg:w-[320px]">
          <section className="border-border flex flex-col gap-4 rounded-xl border bg-white p-6">
            <h3 className="text-foreground text-sm font-semibold">{t("disputes.detail.info")}</h3>

            <DetailRow label={t("disputes.detail.reason")} value={reasonLabel} />

            <DetailRow
              label={t("disputes.detail.status")}
              value={t(`disputes.status.${dispute.status}`)}
            />

            <div className="flex flex-col gap-1.5">
              <span className="text-muted-foreground text-xs">{t("disputes.detail.campaign")}</span>
              {application?.campaignId ? (
                <button
                  type="button"
                  onClick={() => navigate(campaignDetailUrl(application.campaignId))}
                  className="text-primary truncate text-left text-sm font-medium hover:underline"
                >
                  {application.campaignName ?? "—"}
                </button>
              ) : (
                <span className="text-foreground text-sm">—</span>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-muted-foreground text-xs">
                {t("disputes.detail.counterpartyInfluencer")}
              </span>
              <div className="flex items-center gap-2">
                <Avatar className="size-7 shrink-0">
                  <AvatarImage
                    src={application?.influencerAvatarUrl ?? undefined}
                    alt={counterpartName}
                  />
                  <AvatarFallback className="bg-primary/10 text-primary text-[10px] font-semibold">
                    {getInitials(counterpartName)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-col">
                  <span className="text-foreground truncate text-sm font-medium">
                    {counterpartName}
                  </span>
                  {counterpartHandle ? (
                    <span className="text-muted-foreground truncate text-xs">
                      {counterpartHandle}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <DetailRow label={t("disputes.detail.openedBy")} value={initiatorRole} />

            <DetailRow
              label={t("common.created")}
              value={format(new Date(dispute.createdAt), "dd.MM.yyyy HH:mm")}
            />
          </section>
        </aside>
      </div>
    </PageLayout>
  );
}

function DisputeMessage({ msg, myUserId }: { msg: ChatMessageDto; myUserId: string | null }) {
  const { t } = useTranslation();

  if (msg.type === "System") {
    return (
      <div className="flex justify-center">
        <div className="bg-muted/60 text-muted-foreground inline-flex max-w-[80%] items-center gap-2 rounded-full px-3 py-1.5 text-xs">
          <span className="size-1.5 rounded-full bg-amber-500" />
          <span className="text-foreground/80 font-medium">{msg.body}</span>
          <span aria-hidden>·</span>
          <span>{format(new Date(msg.createdAt), "dd.MM.yyyy HH:mm")}</span>
        </div>
      </div>
    );
  }

  const isMe = !!myUserId && msg.senderUserId === myUserId;
  const senderName = isMe ? t("chat.you") : (msg.senderName ?? "User");

  return (
    <div className={cn("flex flex-col gap-1.5", isMe && "items-end")}>
      <div className={cn("flex items-center gap-2", isMe && "flex-row-reverse")}>
        <Avatar className="size-7 shrink-0">
          <AvatarFallback
            className={cn(
              "text-xs font-semibold",
              isMe ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
            )}
          >
            {getInitials(senderName)}
          </AvatarFallback>
        </Avatar>
        <span className="text-foreground text-sm font-medium">{senderName}</span>
        <span className="text-muted-foreground text-xs">
          {format(new Date(msg.createdAt), "dd.MM.yyyy HH:mm")}
        </span>
      </div>
      <div
        className={cn("flex max-w-md flex-col gap-2", isMe ? "mr-9 items-end" : "ml-9 items-start")}
      >
        {msg.body ? (
          <div
            className={cn(
              "rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap shadow-sm",
              isMe
                ? "bg-primary text-primary-foreground rounded-tr-sm"
                : "text-foreground border-border rounded-tl-sm border bg-white"
            )}
          >
            {msg.body}
          </div>
        ) : null}
        {msg.files.length > 0 ? (
          <div className="flex flex-wrap gap-2 pt-1">
            {msg.files.map((f) => (
              <FileDownloadLink
                key={f.id}
                fileId={f.fileId}
                fileName={f.originalName}
                variant="link"
              />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-muted-foreground text-xs">{label}</span>
      <span className="text-foreground text-sm">{value}</span>
    </div>
  );
}

function DisputeDetailSkeleton() {
  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <div className="flex flex-1 flex-col gap-4">
        <div className="border-border rounded-xl border bg-white p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <Skeleton className="size-10 rounded-lg" />
              <div className="flex flex-col gap-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-3 w-64" />
              </div>
            </div>
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
          <Skeleton className="mt-4 h-20 w-full rounded-lg" />
        </div>
        <div className="border-border rounded-xl border bg-white p-6">
          <Skeleton className="h-5 w-32" />
          <div className="mt-4 flex flex-col gap-3">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-12 w-2/3" />
          </div>
        </div>
      </div>
      <aside className="flex w-full flex-col gap-4 lg:w-[320px]">
        <div className="border-border rounded-xl border bg-white p-6">
          <Skeleton className="h-5 w-24" />
          <div className="mt-4 flex flex-col gap-4">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex flex-col gap-1.5">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-4 w-40" />
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
