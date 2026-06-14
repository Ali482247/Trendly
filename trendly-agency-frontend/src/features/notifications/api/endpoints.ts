/**
 * Notifications are temporarily disabled - the backend doesn't ship the feature yet.
 * These stubs return empty/no-op results so the bell and list UI stay intact without 404s.
 * Restore the real endpoints when the backend lands `/api/v1/notifications`.
 */

export interface NotificationDto {
  id: string;
  userId: string;
  title: string;
  message: string;
  linkUrl?: string | null;
  isRead: boolean;
  createdAt: string;
}

export function getNotifications(): Promise<NotificationDto[]> {
  return Promise.resolve([]);
}

export function getUnreadCount(): Promise<number> {
  return Promise.resolve(0);
}

export function markNotificationRead(_id: string): Promise<void> {
  return Promise.resolve();
}

export function markAllNotificationsRead(): Promise<void> {
  return Promise.resolve();
}
