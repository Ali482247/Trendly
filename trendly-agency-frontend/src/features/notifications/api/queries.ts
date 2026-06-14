import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getNotifications,
  getUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/features/notifications/api/endpoints";
import { notificationsKeys } from "@/features/notifications/api/keys";
import { tokenStore } from "@/shared/api/token-store";

export function useNotificationsQuery() {
  return useQuery({
    queryKey: notificationsKeys.list(),
    queryFn: getNotifications,
    enabled: tokenStore.hasTokens(),
  });
}

export function useUnreadCountQuery() {
  return useQuery({
    queryKey: notificationsKeys.unreadCount(),
    queryFn: getUnreadCount,
    enabled: tokenStore.hasTokens(),
    refetchInterval: 60_000,
  });
}

export function useMarkNotificationReadMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationsKeys.all });
    },
  });
}

export function useMarkAllNotificationsReadMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationsKeys.all });
    },
  });
}
