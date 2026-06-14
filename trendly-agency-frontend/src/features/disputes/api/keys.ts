export const disputeKeys = {
  all: ["disputes"] as const,
  lists: () => [...disputeKeys.all, "list"] as const,
  details: () => [...disputeKeys.all, "detail"] as const,
  detail: (id: string) => [...disputeKeys.details(), id] as const,
  chats: () => [...disputeKeys.all, "chat"] as const,
  chat: (chatId: string) => [...disputeKeys.chats(), chatId] as const,
};
