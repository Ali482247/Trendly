import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Search, ImageIcon, X, FileText } from "lucide-react";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { Skeleton } from "@/shared/ui/Skeleton";
import { uploadFile, type UploadResult } from "@/shared/api/file-upload";
import { cn } from "@/shared/utils";
import { getInitials } from "@/shared/utils/get-initials";
import { toast } from "sonner";

export type ChatKind = "direct" | "application" | "dispute";

export interface ChatContact {
  id: string;
  /** Counterparty display name (or fallback label when none). */
  name: string;
  /** Last-message preview / subtitle. */
  email: string;
  avatarUrl?: string | null;
  /** Logical type of the underlying chat — used for badge + grouping. */
  kind?: ChatKind;
  /** Optional context string shown under the name (e.g. campaign name). */
  context?: string | null;
  /** Number of unread messages — drives bold + badge. */
  unreadCount?: number;
  /** ISO timestamp of last message, displayed in the row. */
  lastMessageAt?: string | null;
}

export interface ChatMessageFile {
  id: string;
  name: string;
  url: string;
  mimeType?: string;
}

export interface ChatMessage {
  id: string | number;
  /** "me" / "other" for human messages, "system" for system events. */
  from: "me" | "other" | "system";
  /** Display name (only used for "other" messages). */
  name?: string;
  /** Optional avatar URL for the sender (only used for "other" messages). */
  avatarUrl?: string | null;
  time: string;
  text?: string;
  files?: ChatMessageFile[];
  /**
   * Optional internal route — when set on a system message, the badge becomes
   * a link (e.g. to the application or dispute the message refers to).
   */
  linkTo?: string;
}

function isImageMime(mime?: string) {
  return !!mime && mime.startsWith("image/");
}

function formatLastMessageTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return d.toLocaleDateString([], { day: "2-digit", month: "2-digit" });
}

export interface ChatPanelProps {
  contacts: ChatContact[];
  messagesMap: Record<string, ChatMessage[]>;
  /** Slot rendered between the search input and contacts list (e.g. filter tabs). */
  filterSlot?: ReactNode;
  /** Slot rendered when no contact is selected. Falls back to a generic prompt. */
  emptySlot?: ReactNode;
  /** Optional controlled selection. When omitted, the panel manages selection internally. */
  selectedContactId?: string | null;
  onSelectContact?: (contactId: string) => void;
  /** Called when user sends a message. */
  onSendMessage?: (contactId: string, text: string, fileIds: string[]) => void;
  /** Typing indicator text */
  typingText?: string;
  /** Whether messages are loading */
  isLoading?: boolean;
}

export function ChatPanel({
  contacts,
  messagesMap,
  filterSlot,
  emptySlot,
  selectedContactId,
  onSelectContact,
  onSendMessage,
  typingText,
  isLoading,
}: ChatPanelProps) {
  const { t } = useTranslation();
  const [internalSelected, setInternalSelected] = useState<string | null>(null);
  const [messageText, setMessageText] = useState("");
  const [search, setSearch] = useState("");
  const [pendingFiles, setPendingFiles] = useState<UploadResult[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isControlled = selectedContactId !== undefined;
  const selectedContact = isControlled ? selectedContactId : internalSelected;

  function selectContact(id: string) {
    if (!isControlled) setInternalSelected(id);
    onSelectContact?.(id);
  }

  const filteredContacts = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      (c.context ?? "").toLowerCase().includes(search.toLowerCase())
  );

  const messages = selectedContact ? (messagesMap[selectedContact] ?? []) : [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, selectedContact]);

  async function handleFilesSelected(filesList: FileList | null) {
    if (!filesList || filesList.length === 0) return;
    setIsUploading(true);
    try {
      const uploads: UploadResult[] = [];
      for (const file of Array.from(filesList)) {
        try {
          const result = await uploadFile(file);
          uploads.push(result);
        } catch (err) {
          toast.error(err instanceof Error ? err.message : t("common.somethingWentWrong"));
        }
      }
      if (uploads.length > 0) {
        setPendingFiles((prev) => [...prev, ...uploads]);
      }
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function removePendingFile(id: string) {
    setPendingFiles((prev) => prev.filter((f) => f.id !== id));
  }

  function handleSend() {
    if (!selectedContact || !onSendMessage) return;
    const trimmed = messageText.trim();
    const fileIds = pendingFiles.map((f) => f.id);
    if (!trimmed && fileIds.length === 0) return;

    onSendMessage(selectedContact, trimmed, fileIds);
    setMessageText("");
    setPendingFiles([]);
  }

  return (
    <div className="flex flex-1 overflow-hidden">
      <aside className="border-border flex w-[340px] shrink-0 flex-col border-r bg-white">
        <div className="flex flex-col gap-3 p-4">
          <div className="relative">
            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              placeholder={t("chat.searchPlaceholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border-border h-10 pl-9 text-sm"
            />
          </div>
          {filterSlot}
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredContacts.map((contact) => {
            const isActive = selectedContact === contact.id;
            return (
              <button
                key={contact.id}
                type="button"
                onClick={() => selectContact(contact.id)}
                className={cn(
                  "border-border flex w-full items-center gap-3 border-b px-4 py-3 text-left transition",
                  isActive ? "bg-muted/50" : "hover:bg-muted/30"
                )}
              >
                <Avatar className="size-10 shrink-0">
                  <AvatarImage src={contact.avatarUrl ?? undefined} alt={contact.name} />
                  <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                    {getInitials(contact.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-sm font-semibold text-foreground">
                    {contact.name}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">{contact.email}</span>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      <section className="bg-muted/20 flex flex-1 flex-col">
        {selectedContact ? (
          <>
            <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-6">
              {isLoading ? (
                <MessagesSkeleton />
              ) : messages.length === 0 ? (
                <div className="flex flex-1 items-center justify-center">
                  <p className="text-muted-foreground text-sm">{t("chat.startConversation")}</p>
                </div>
              ) : (
                messages.map((msg) => <MessageBubble key={msg.id} msg={msg} />)
              )}
              <div ref={messagesEndRef} />
            </div>

            {typingText && (
              <div className="px-6 pb-1">
                <span className="text-muted-foreground text-xs italic">{typingText}</span>
              </div>
            )}

            <div className="border-border flex flex-col gap-2 border-t bg-white px-4 py-3">
              {pendingFiles.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {pendingFiles.map((file) => (
                    <PendingFileChip
                      key={file.id}
                      file={file}
                      onRemove={() => removePendingFile(file.id)}
                    />
                  ))}
                </div>
              )}
              <div className="flex items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => handleFilesSelected(e.target.files)}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                  aria-label={t("chat.attach")}
                  className="text-muted-foreground hover:text-foreground shrink-0 transition"
                >
                  <FileText className="size-5" />
                </button>
                <Input
                  placeholder={t("chat.message")}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  className="border-border h-10 flex-1 text-sm"
                />
                <Button
                  size="sm"
                  className="h-10 shrink-0 bg-[#009CDE] px-5 text-white hover:bg-[#007ab8]"
                  type="button"
                  onClick={handleSend}
                  disabled={isUploading || (!messageText.trim() && pendingFiles.length === 0)}
                >
                  {t("chat.send")}
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
            {emptySlot ?? (
              <div className="flex flex-col gap-2 text-center">
                <h2 className="text-foreground text-xl font-semibold">{t("chat.noChatsTitle")}</h2>
                <p className="text-muted-foreground max-w-sm text-sm leading-relaxed">
                  {t("chat.noChatsDesc")}
                </p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function ChatKindBadge({ kind }: { kind: ChatKind }) {
  const { t } = useTranslation();
  const styles =
    kind === "dispute"
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : kind === "application"
        ? "bg-sky-50 text-sky-700 border-sky-200"
        : "bg-slate-50 text-slate-600 border-slate-200";
  const label =
    kind === "dispute"
      ? t("chat.kind.dispute", "Dispute")
      : kind === "application"
        ? t("chat.kind.application", "Application")
        : t("chat.kind.direct", "Direct");
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-1.5 py-0 text-[10px] leading-4 font-medium",
        styles
      )}
    >
      {label}
    </span>
  );
}

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const { t } = useTranslation();

  if (msg.from === "system") {
    const inner = (
      <>
        <span className="size-1.5 rounded-full bg-amber-500" />
        {msg.text ? <span className="text-foreground/80 font-medium">{msg.text}</span> : null}
        {msg.time ? <span className="text-muted-foreground">{msg.time}</span> : null}
      </>
    );
    return (
      <div className="my-1 flex items-center justify-center gap-3">
        <span className="bg-border h-px flex-1" />
        {msg.linkTo ? (
          <Link
            to={msg.linkTo}
            className="border-border hover:border-primary/40 hover:bg-primary/5 inline-flex items-center gap-2 rounded-full border bg-white px-3 py-1 text-xs transition-colors"
          >
            {inner}
          </Link>
        ) : (
          <div className="border-border inline-flex items-center gap-2 rounded-full border bg-white px-3 py-1 text-xs">
            {inner}
          </div>
        )}
        <span className="bg-border h-px flex-1" />
      </div>
    );
  }

  const isMe = msg.from === "me";
  const senderName = isMe ? t("chat.you") : (msg.name ?? "User");

  return (
    <div className={cn("flex flex-col gap-1.5", isMe && "items-end")}>
      <div className={cn("flex items-center gap-2", isMe && "flex-row-reverse")}>
        <Avatar className="size-7 shrink-0">
          <AvatarImage src={msg.avatarUrl ?? undefined} alt={senderName} />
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
        <span className="text-muted-foreground text-xs">{msg.time}</span>
      </div>

      <div
        className={cn("flex max-w-md flex-col gap-2", isMe ? "mr-9 items-end" : "ml-9 items-start")}
      >
        {msg.files && msg.files.length > 0 && (
          <div className="flex w-full flex-col gap-2">
            {msg.files.map((file) => (
              <AttachmentTile key={file.id} file={file} fromMe={isMe} />
            ))}
          </div>
        )}
        {msg.text && (
          <div
            className={cn(
              "rounded-2xl px-4 py-2.5 text-sm shadow-sm",
              isMe
                ? "bg-primary text-primary-foreground rounded-tr-sm"
                : "text-foreground rounded-tl-sm bg-white"
            )}
          >
            {msg.text}
          </div>
        )}
      </div>
    </div>
  );
}

function MessagesSkeleton() {
  return (
    <div className="flex flex-1 flex-col gap-5">
      {[0, 1, 2, 3].map((i) => {
        const fromMe = i % 2 === 1;
        return (
          <div key={i} className={cn("flex flex-col gap-1.5", fromMe && "items-end")}>
            <div className={cn("flex items-center gap-2", fromMe && "flex-row-reverse")}>
              <Skeleton className="size-7 rounded-full" />
              <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className={cn("h-10 rounded-2xl", fromMe ? "mr-9 w-48" : "ml-9 w-56")} />
          </div>
        );
      })}
    </div>
  );
}

function AttachmentTile({ file, fromMe }: { file: ChatMessageFile; fromMe: boolean }) {
  if (isImageMime(file.mimeType)) {
    return (
      <a
        href={file.url}
        target="_blank"
        rel="noreferrer"
        className={cn(
          "block max-w-[280px] overflow-hidden rounded-2xl bg-white shadow-sm",
          fromMe ? "rounded-tr-sm" : "rounded-tl-sm"
        )}
      >
        <img src={file.url} alt={file.name} className="bg-muted h-[200px] w-[280px] object-cover" />
        <div className="text-foreground px-3 py-2 text-xs font-medium">{file.name}</div>
      </a>
    );
  }
  return (
    <a
      href={file.url}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "border-border hover:bg-muted/40 flex max-w-[280px] items-center gap-2 rounded-2xl border bg-white px-3 py-2 shadow-sm transition",
        fromMe ? "rounded-tr-sm" : "rounded-tl-sm"
      )}
    >
      <span className="bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-md">
        {isImageMime(file.mimeType) ? (
          <ImageIcon className="size-4" />
        ) : (
          <FileText className="size-4" />
        )}
      </span>
      <span className="text-foreground truncate text-sm">{file.name}</span>
    </a>
  );
}

function PendingFileChip({ file, onRemove }: { file: UploadResult; onRemove: () => void }) {
  return (
    <span className="border-border bg-muted/40 inline-flex items-center gap-2 rounded-full border py-1 pr-1 pl-2 text-xs">
      {isImageMime(file.mimeType) ? (
        <ImageIcon className="text-muted-foreground size-3.5" />
      ) : (
        <FileText className="text-muted-foreground size-3.5" />
      )}
      <span className="max-w-[160px] truncate">{file.originalName}</span>
      <button
        type="button"
        onClick={onRemove}
        className="text-muted-foreground hover:text-foreground rounded-full p-0.5"
        aria-label="Remove"
      >
        <X className="size-3" />
      </button>
    </span>
  );
}
