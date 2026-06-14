import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PageLayout } from "@/shared/components/PageLayout";
import { ChatListSkeleton } from "@/shared/components/ChatListSkeleton";
import {
  ChatPanel,
  type ChatContact,
  type ChatKind,
  type ChatMessage,
  type ChatMessageFile,
} from "@/shared/components/ChatPanel";
import {
  applicationApi,
  campaignApi,
  chatApi,
  disputeApi,
  type ApplicationDto,
  type ChatMessageDto,
  type ChatSummaryDto,
  type ChatType,
  type PageResponse,
} from "@/shared/api/backend";
import { useCurrentUserQuery } from "@/shared/hooks/useCurrentUser";
import { campaignDetailUrl, disputeDetailUrl } from "@/shared/constants";
import { cn } from "@/shared/utils";

const TABS = ["all", "active", "unread", "archive"] as const;
type Tab = (typeof TABS)[number];

const CHATS_KEY = ["chats", "mine"] as const;
const GROUP_MESSAGES_KEY = (chatIds: string[]) =>
  ["chats", "group-messages", [...chatIds].sort().join(",")] as const;
const CHAT_CONTEXTS_KEY = (chatIds: string[]) => ["chats", "contexts", chatIds.sort().join(",")];

const POLL_MS = 5_000;

interface ChatGroup {
  /** Stable key — counterparty userId when known, else underlying chat id. */
  groupId: string;
  counterpartUserId: string | null;
  counterpartName: string;
  counterpartAvatarUrl: string | null;
  chats: ChatSummaryDto[];
  unreadCount: number;
  lastMessageAt: string | null;
  lastMessagePreview: string | null;
}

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

function groupChats(chats: ChatSummaryDto[], myUserId: string | null): ChatGroup[] {
  const byKey = new Map<string, ChatGroup>();
  for (const chat of chats) {
    const counterpart =
      chat.members.find((m) => !myUserId || m.userId !== myUserId) ?? chat.members[0] ?? null;
    const key = counterpart?.userId ?? `chat:${chat.id}`;
    const existing = byKey.get(key);
    if (existing) {
      existing.chats.push(chat);
      existing.unreadCount += chat.unreadCount;
      if (
        chat.lastMessageAt &&
        (!existing.lastMessageAt || chat.lastMessageAt > existing.lastMessageAt)
      ) {
        existing.lastMessageAt = chat.lastMessageAt;
        existing.lastMessagePreview = chat.lastMessagePreview;
      }
    } else {
      byKey.set(key, {
        groupId: key,
        counterpartUserId: counterpart?.userId ?? null,
        counterpartName: counterpart?.displayName ?? "",
        counterpartAvatarUrl: counterpart?.avatarUrl ?? null,
        chats: [chat],
        unreadCount: chat.unreadCount,
        lastMessageAt: chat.lastMessageAt,
        lastMessagePreview: chat.lastMessagePreview,
      });
    }
  }
  return Array.from(byKey.values());
}

function pickActiveChatId(group: ChatGroup): string | null {
  if (group.chats.length === 0) return null;
  const sorted = [...group.chats].sort((a, b) => {
    const at = a.lastMessageAt ?? a.updatedAt ?? a.createdAt;
    const bt = b.lastMessageAt ?? b.updatedAt ?? b.createdAt;
    return at < bt ? 1 : at > bt ? -1 : 0;
  });
  return sorted[0]?.id ?? null;
}

interface SeparatorContext {
  chat: ChatSummaryDto;
  applicationMap: Record<string, ApplicationDto>;
  t: (key: string, fallback: string) => string;
}

function separatorTextFor({ chat, applicationMap, t }: SeparatorContext): string {
  const kind = chatKindFromType(chat.type);
  if (kind === "dispute") {
    return t("chat.kind.dispute", "Dispute");
  }
  if (kind === "application") {
    const app = chat.applicationId ? applicationMap[chat.applicationId] : null;
    const campaign = app?.campaignName;
    const base = t("chat.kind.application", "Application");
    return campaign ? `${base} · ${campaign}` : base;
  }
  return t("chat.kind.direct", "Direct");
}

function linkForChat(
  chat: ChatSummaryDto,
  applicationMap: Record<string, ApplicationDto>
): string | undefined {
  if (chat.type === "Dispute" && chat.disputeId) return disputeDetailUrl(chat.disputeId);
  if (chat.type === "Application" && chat.applicationId) {
    const app = applicationMap[chat.applicationId];
    if (app?.campaignId) return campaignDetailUrl(app.campaignId);
  }
  return undefined;
}

function buildMergedMessages(
  group: ChatGroup,
  pages: PageResponse<ChatMessageDto>[],
  applicationMap: Record<string, ApplicationDto>,
  myUserId: string | null,
  t: (key: string, fallback: string) => string
): ChatMessage[] {
  const orderedChats = [...group.chats].sort((a, b) =>
    a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0
  );
  const pageByChatId = new Map<string, PageResponse<ChatMessageDto>>();
  group.chats.forEach((c, i) => {
    if (pages[i]) pageByChatId.set(c.id, pages[i]);
  });

  const out: ChatMessage[] = [];
  for (const chat of orderedChats) {
    const link = linkForChat(chat, applicationMap);
    out.push({
      id: `sep:${chat.id}`,
      from: "system",
      time: timeOf(chat.createdAt),
      text: separatorTextFor({ chat, applicationMap, t }),
      linkTo: link,
    });

    const page = pageByChatId.get(chat.id);
    const items = page?.items ?? [];
    for (const m of items) {
      if (m.type === "System") {
        out.push({
          id: m.id,
          from: "system",
          time: timeOf(m.createdAt),
          text: m.body,
          linkTo: link,
        });
        continue;
      }
      const isMe = !!myUserId && m.senderUserId === myUserId;
      out.push({
        id: m.id,
        from: isMe ? "me" : "other",
        name: isMe ? undefined : (m.senderName ?? "User"),
        avatarUrl: undefined,
        time: timeOf(m.createdAt),
        text: m.body || undefined,
        files: m.files.length > 0 ? m.files.map(dtoToFile) : undefined,
      });
    }
  }
  return out;
}

export function ChatPage() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<Tab>("all");
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);

  const { data: currentUser } = useCurrentUserQuery();
  const myUserId = currentUser?.id ?? null;

  const { data: chats = [], isLoading: loadingChats } = useQuery({
    queryKey: CHATS_KEY,
    queryFn: () => chatApi.mine(),
    refetchInterval: POLL_MS,
  });

  const { data: campaignsPage } = useQuery({
    queryKey: ["campaigns", "mine", "count"],
    queryFn: () => campaignApi.mine({ pageSize: 1 }),
    staleTime: 60_000,
  });

  const { data: disputes = [] } = useQuery({
    queryKey: ["disputes", "mine", "count"],
    queryFn: () => disputeApi.mine(),
    staleTime: 60_000,
  });

  const applicationChatIds = useMemo(
    () => chats.filter((c) => c.applicationId).map((c) => c.applicationId!) as string[],
    [chats]
  );
  const uniqueAppIds = useMemo(() => Array.from(new Set(applicationChatIds)), [applicationChatIds]);

  const { data: applicationMap = {} } = useQuery({
    queryKey: CHAT_CONTEXTS_KEY(uniqueAppIds),
    enabled: uniqueAppIds.length > 0,
    queryFn: async () => {
      const apps = await Promise.all(
        uniqueAppIds.map((id) => applicationApi.get(id).catch(() => null as ApplicationDto | null))
      );
      const map: Record<string, ApplicationDto> = {};
      apps.forEach((a) => {
        if (a) map[a.id] = a;
      });
      return map;
    },
    staleTime: 60_000,
  });

  const groups = useMemo(() => groupChats(chats, myUserId), [chats, myUserId]);

  const sortedGroups = useMemo(
    () =>
      [...groups].sort((a, b) => {
        const at = a.lastMessageAt ?? "";
        const bt = b.lastMessageAt ?? "";
        return at < bt ? 1 : at > bt ? -1 : 0;
      }),
    [groups]
  );

  const visibleGroups = useMemo(() => {
    let list = sortedGroups;
    if (activeTab === "unread") list = list.filter((g) => g.unreadCount > 0);
    if (activeTab === "active") list = list.filter((g) => g.lastMessageAt);
    return list;
  }, [sortedGroups, activeTab]);

  const groupMap = useMemo(() => {
    const map = new Map<string, ChatGroup>();
    groups.forEach((g) => map.set(g.groupId, g));
    return map;
  }, [groups]);

  const selectedGroup = selectedGroupId ? (groupMap.get(selectedGroupId) ?? null) : null;
  const selectedChatIds = useMemo(
    () => (selectedGroup ? selectedGroup.chats.map((c) => c.id) : []),
    [selectedGroup]
  );

  const { data: groupPages, isLoading: loadingMessages } = useQuery({
    queryKey: selectedChatIds.length > 0 ? GROUP_MESSAGES_KEY(selectedChatIds) : ["chats", "none"],
    queryFn: async () => {
      const results = await Promise.all(selectedChatIds.map((id) => chatApi.messages(id, 1, 100)));
      return results;
    },
    enabled: selectedChatIds.length > 0,
    refetchInterval: selectedChatIds.length > 0 ? POLL_MS : false,
  });

  const sendMutation = useMutation({
    mutationFn: ({ chatId, body, fileIds }: { chatId: string; body: string; fileIds: string[] }) =>
      chatApi.send(chatId, body, fileIds.length > 0 ? fileIds : undefined),
    onSuccess: () => {
      if (selectedChatIds.length > 0) {
        qc.invalidateQueries({ queryKey: GROUP_MESSAGES_KEY(selectedChatIds) });
      }
      qc.invalidateQueries({ queryKey: CHATS_KEY });
    },
  });

  useEffect(() => {
    if (!selectedGroup) return;
    const unreadChatIds = selectedGroup.chats.filter((c) => c.unreadCount > 0).map((c) => c.id);
    if (unreadChatIds.length === 0) return;
    unreadChatIds.forEach((id) => {
      chatApi.markRead(id).catch(() => {
        /* non-fatal */
      });
    });
    const cleared = new Set(unreadChatIds);
    qc.setQueryData<ChatSummaryDto[]>(CHATS_KEY, (prev) =>
      prev?.map((c) => (cleared.has(c.id) ? { ...c, unreadCount: 0 } : c))
    );
  }, [selectedGroup, qc]);

  const groupToContact = (g: ChatGroup): ChatContact => {
    const latestChat = g.chats.reduce((latest, c) => {
      const lt = latest.lastMessageAt ?? latest.updatedAt ?? latest.createdAt;
      const ct = c.lastMessageAt ?? c.updatedAt ?? c.createdAt;
      return ct > lt ? c : latest;
    }, g.chats[0]);
    const latestKind = chatKindFromType(latestChat.type);
    const fallbackName =
      latestKind === "dispute"
        ? t("chat.disputeChat")
        : latestKind === "application"
          ? t("chat.applicationChat")
          : t("chat.directChat");

    const hasDispute = g.chats.some((c) => c.type === "Dispute");
    const hasApplication = g.chats.some((c) => c.type === "Application");
    const kind: ChatKind = hasDispute ? "dispute" : hasApplication ? "application" : "direct";

    const context = buildContextLabel(g, applicationMap, t);

    return {
      id: g.groupId,
      name: g.counterpartName || fallbackName,
      email: g.lastMessagePreview ?? fallbackName,
      avatarUrl: g.counterpartAvatarUrl,
      kind,
      context,
      unreadCount: g.unreadCount,
      lastMessageAt: g.lastMessageAt,
    };
  };

  const contacts = useMemo<ChatContact[]>(
    () => visibleGroups.map(groupToContact),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [visibleGroups, myUserId, applicationMap, t]
  );

  const messagesMap: Record<string, ChatMessage[]> = useMemo(() => {
    if (!selectedGroup || !groupPages) return {};
    return {
      [selectedGroup.groupId]: buildMergedMessages(
        selectedGroup,
        groupPages,
        applicationMap,
        myUserId,
        t
      ),
    };
  }, [selectedGroup, groupPages, applicationMap, myUserId, t]);

  const totalUnreadMessages = groups.reduce((acc, g) => acc + g.unreadCount, 0);
  const totalUnread = groups.reduce((acc, g) => acc + (g.unreadCount > 0 ? 1 : 0), 0);
  const campaignsCount = campaignsPage?.total ?? 0;
  const disputesCount = disputes.filter((d) => d.status === "Open" || d.status === "UnderReview").length;

  const handleSend = (groupId: string, text: string, fileIds: string[]) => {
    const group = groupMap.get(groupId);
    if (!group) return;
    const targetChatId = pickActiveChatId(group);
    if (!targetChatId) return;
    sendMutation.mutate({ chatId: targetChatId, body: text, fileIds });
  };

  return (
    <PageLayout title={t("sidebar.chat")} noPadding fullHeight>
      {loadingChats ? (
        <ChatListSkeleton />
      ) : (
        <ChatPanel
          contacts={contacts}
          messagesMap={messagesMap}
          isLoading={loadingMessages}
          selectedContactId={selectedGroupId}
          onSelectContact={setSelectedGroupId}
          onSendMessage={handleSend}
          filterSlot={
            <div className="bg-muted flex rounded-lg p-0.5">
              {TABS.map((tab) => {
                const showBadge = tab === "unread" && totalUnread > 0;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={cn(
                      "flex flex-1 items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium transition",
                      activeTab === tab
                        ? "bg-white text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {t(`chat.tabs.${tab}`)}
                    {showBadge ? (
                      <span className="bg-primary text-primary-foreground inline-flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-semibold">
                        {Math.min(99, totalUnread)}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          }
          emptySlot={
            <div className="flex flex-col items-center gap-8 p-8 text-center">
              <div>
                <h2 className="text-foreground text-2xl font-bold">{t("chat.selectChat")}</h2>
                <p className="text-muted-foreground mt-2 max-w-sm text-sm leading-relaxed">
                  {t("chat.selectChatDesc")}
                </p>
              </div>
              <div className="grid w-full max-w-2xl grid-cols-3 gap-4">
                <div className="rounded-xl border border-border bg-white p-4 text-left">
                  <p className="text-sm font-semibold text-foreground">{t("chat.activeCampaigns")}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("chat.activeCampaignsCount", { count: campaignsCount })}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-white p-4 text-left">
                  <p className="text-sm font-semibold text-foreground">{t("chat.awaitingReply")}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("chat.unreadMessagesCount", { count: totalUnreadMessages })}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-white p-4 text-left">
                  <p className="text-sm font-semibold text-foreground">{t("chat.disputesAndComplaints")}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("chat.activeDisputesCount", { count: disputesCount })}
                  </p>
                </div>
              </div>
            </div>
          }
        />
      )}
    </PageLayout>
  );
}

function buildContextLabel(
  group: ChatGroup,
  applicationMap: Record<string, ApplicationDto>,
  t: (key: string, fallback: string) => string
): string | null {
  const disputeCount = group.chats.filter((c) => c.type === "Dispute").length;
  const appChats = group.chats.filter((c) => c.type === "Application");
  const parts: string[] = [];
  if (disputeCount > 0) {
    parts.push(
      disputeCount === 1
        ? t("chat.kind.dispute", "Dispute")
        : `${disputeCount} ${t("chat.kind.dispute", "Dispute")}`
    );
  }
  if (appChats.length > 0) {
    const campaignNames = Array.from(
      new Set(
        appChats
          .map((c) => (c.applicationId ? applicationMap[c.applicationId]?.campaignName : null))
          .filter((n): n is string => !!n)
      )
    );
    if (campaignNames.length === 1) {
      parts.push(campaignNames[0]);
    } else if (campaignNames.length > 1) {
      parts.push(`${campaignNames.length} ${t("chat.kind.application", "Application")}`);
    } else {
      parts.push(t("chat.kind.application", "Application"));
    }
  }
  return parts.length > 0 ? parts.join(" · ") : null;
}
