import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChatPanel,
  type ChatContact,
  type ChatKind,
  type ChatMessage,
  type ChatMessageFile,
} from "@/shared/components/ChatPanel";
import { ChatListSkeleton } from "@/shared/components/ChatListSkeleton";
import {
  applicationApi,
  chatApi,
  type ChatMessageDto,
  type ChatSummaryDto,
  type ChatType,
} from "@/shared/api/backend";
import { useCurrentUserQuery } from "@/shared/hooks/useCurrentUser";

const POLL_MS = 5_000;

const CAMPAIGN_CHATS_KEY = (campaignId: string) => ["chats", "campaign", campaignId] as const;
const MESSAGES_KEY = (chatId: string) => ["chats", chatId, "messages"] as const;

function timeOf(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function chatKindFromType(type: ChatType): ChatKind {
  if (type === "Dispute") return "dispute";
  if (type === "Application") return "application";
  return "direct";
}

function dtoToFile(file: ChatMessageDto["files"][number]): ChatMessageFile {
  return {
    id: file.id,
    name: file.originalName,
    url: file.url,
    mimeType: file.mimeType,
  };
}

function messagesToView(messages: ChatMessageDto[], myUserId: string | null): ChatMessage[] {
  return messages.map((m) => {
    if (m.type === "System") {
      return {
        id: m.id,
        from: "system",
        time: timeOf(m.createdAt),
        text: m.body,
      } satisfies ChatMessage;
    }
    const isMe = !!myUserId && m.senderUserId === myUserId;
    return {
      id: m.id,
      from: isMe ? "me" : "other",
      name: isMe ? undefined : (m.senderName ?? "User"),
      time: timeOf(m.createdAt),
      text: m.body || undefined,
      files: m.files.length > 0 ? m.files.map(dtoToFile) : undefined,
    } satisfies ChatMessage;
  });
}

interface ChatsTabProps {
  campaignId: string;
}

export function ChatsTab({ campaignId }: ChatsTabProps) {
  const { t } = useTranslation();
  const qc = useQueryClient();

  const { data: currentUser } = useCurrentUserQuery();
  const myUserId = currentUser?.id ?? null;

  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);

  const { data: campaignChats = [], isLoading: loadingChats } = useQuery({
    queryKey: CAMPAIGN_CHATS_KEY(campaignId),
    queryFn: async () => {
      const [allChats, applicationsPage] = await Promise.all([
        chatApi.mine(),
        applicationApi.byCampaign(campaignId, 1, 200),
      ]);
      const appIds = new Set(applicationsPage.items.map((a) => a.id));
      return allChats.filter((c) => c.applicationId !== null && appIds.has(c.applicationId));
    },
    refetchInterval: POLL_MS,
    enabled: Boolean(campaignId),
  });

  const { data: messagesPage, isLoading: loadingMessages } = useQuery({
    queryKey: selectedChatId ? MESSAGES_KEY(selectedChatId) : ["chats", "none"],
    queryFn: () => chatApi.messages(selectedChatId!, 1, 100),
    enabled: Boolean(selectedChatId),
    refetchInterval: selectedChatId ? POLL_MS : false,
  });

  const sendMutation = useMutation({
    mutationFn: ({ chatId, body, fileIds }: { chatId: string; body: string; fileIds: string[] }) =>
      chatApi.send(chatId, body, fileIds.length > 0 ? fileIds : undefined),
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: MESSAGES_KEY(vars.chatId) });
      qc.invalidateQueries({ queryKey: CAMPAIGN_CHATS_KEY(campaignId) });
    },
  });

  useEffect(() => {
    if (!selectedChatId) return;
    chatApi.markRead(selectedChatId).catch(() => {
      /* non-fatal */
    });
    qc.setQueryData<ChatSummaryDto[]>(CAMPAIGN_CHATS_KEY(campaignId), (prev) =>
      prev?.map((c) => (c.id === selectedChatId ? { ...c, unreadCount: 0 } : c))
    );
  }, [selectedChatId, qc, campaignId]);

  const sortedChats = useMemo(() => {
    return [...campaignChats].sort((a, b) => {
      const at = a.lastMessageAt ?? a.updatedAt ?? a.createdAt;
      const bt = b.lastMessageAt ?? b.updatedAt ?? b.createdAt;
      return at < bt ? 1 : at > bt ? -1 : 0;
    });
  }, [campaignChats]);

  const contacts = useMemo<ChatContact[]>(() => {
    return sortedChats.map((s) => {
      const counterpart = s.members.find((m) => !myUserId || m.userId !== myUserId) ?? s.members[0];
      const kind = chatKindFromType(s.type);
      const fallback = kind === "dispute" ? t("chat.disputeChat") : t("chat.applicationChat");
      return {
        id: s.id,
        name: counterpart?.displayName ?? fallback,
        email: s.lastMessagePreview ?? fallback,
        avatarUrl: counterpart?.avatarUrl ?? null,
        kind,
        context: kind === "dispute" ? t("chat.kind.dispute", "Dispute") : null,
        unreadCount: s.unreadCount,
        lastMessageAt: s.lastMessageAt,
      };
    });
  }, [sortedChats, myUserId, t]);

  const messagesMap: Record<string, ChatMessage[]> = useMemo(() => {
    if (!selectedChatId || !messagesPage) return {};
    return { [selectedChatId]: messagesToView(messagesPage.items, myUserId) };
  }, [selectedChatId, messagesPage, myUserId]);

  if (loadingChats) {
    return <ChatListSkeleton />;
  }

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      <ChatPanel
        contacts={contacts}
        messagesMap={messagesMap}
        isLoading={loadingMessages}
        selectedContactId={selectedChatId}
        onSelectContact={setSelectedChatId}
        onSendMessage={(chatId, text, fileIds) =>
          sendMutation.mutate({ chatId, body: text, fileIds })
        }
        emptySlot={
          <div className="flex flex-col gap-2 text-center">
            <h2 className="text-foreground text-xl font-semibold">{t("chat.noChatsTitle")}</h2>
            <p className="text-muted-foreground max-w-sm text-sm leading-relaxed">
              {t("chat.noChatsDesc")}
            </p>
          </div>
        }
      />
    </div>
  );
}
