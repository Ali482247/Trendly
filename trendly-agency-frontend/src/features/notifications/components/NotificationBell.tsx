import { Link } from "react-router-dom";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/shared/ui/DropdownMenu";
import { Button } from "@/shared/ui/Button";
import {
  useNotificationsQuery,
  useUnreadCountQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "@/features/notifications/api/queries";
import type { NotificationDto } from "@/features/notifications/api/endpoints";

function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

interface NotificationRowProps {
  notification: NotificationDto;
  onMarkRead: (id: string) => void;
}

function NotificationRow({ notification, onMarkRead }: NotificationRowProps) {
  const content = (
    <div className="flex items-start gap-3">
      <div
        className={`mt-1.5 size-2 shrink-0 rounded-full ${
          notification.isRead ? "bg-muted" : "bg-primary"
        }`}
        aria-hidden
      />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-foreground truncate text-sm font-medium">{notification.title}</span>
        <span className="text-muted-foreground line-clamp-2 text-xs">{notification.message}</span>
        <span className="text-muted-foreground text-[11px]">
          {formatRelative(notification.createdAt)}
        </span>
      </div>
    </div>
  );

  const handleClick = () => {
    if (!notification.isRead) onMarkRead(notification.id);
  };

  if (notification.linkUrl) {
    return (
      <Link
        to={notification.linkUrl}
        onClick={handleClick}
        className="hover:bg-muted/60 block rounded-md px-3 py-2 transition"
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="hover:bg-muted/60 w-full rounded-md px-3 py-2 text-left transition"
    >
      {content}
    </button>
  );
}

export function NotificationBell() {
  const { t } = useTranslation();
  const { data: unreadCount = 0 } = useUnreadCountQuery();
  const { data: items = [], isLoading } = useNotificationsQuery();
  const markOne = useMarkNotificationReadMutation();
  const markAll = useMarkAllNotificationsReadMutation();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="text-sidebar-foreground hover:bg-sidebar-accent relative flex size-8 items-center justify-center rounded-md transition"
          aria-label={t("notifications.title")}
        >
          <Bell className="size-4" />
          {unreadCount > 0 && (
            <span className="bg-destructive absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full text-[9px] font-bold text-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="right" sideOffset={12} className="w-[360px] p-0">
        <div className="border-border flex items-center justify-between border-b px-4 py-3">
          <span className="text-foreground text-sm font-semibold">{t("notifications.title")}</span>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-auto gap-1 px-2 py-1 text-xs"
              onClick={() => markAll.mutate()}
              disabled={markAll.isPending}
            >
              <CheckCheck className="size-3.5" />
              {t("notifications.markAllRead")}
            </Button>
          )}
        </div>
        <div className="flex max-h-[400px] flex-col gap-1 overflow-y-auto p-2">
          {isLoading ? (
            <div className="flex h-20 items-center justify-center">
              <Loader2 className="text-primary size-4 animate-spin" />
            </div>
          ) : items.length === 0 ? (
            <div className="text-muted-foreground px-3 py-8 text-center text-xs">
              {t("notifications.empty")}
            </div>
          ) : (
            items.map((n) => (
              <NotificationRow
                key={n.id}
                notification={n}
                onMarkRead={(id) => markOne.mutate(id)}
              />
            ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
