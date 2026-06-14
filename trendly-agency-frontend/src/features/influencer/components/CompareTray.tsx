import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { X, Users2 } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { Button } from "@/shared/ui/Button";
import { ROUTES } from "@/shared/constants";
import { MAX_COMPARE_SLOTS, useCompareTray } from "@/features/influencer/state/compare-tray";

function initialsOf(source: string): string {
  return source.slice(0, 2).toUpperCase() || "?";
}

export function CompareTray() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { slots, remove, clear } = useCompareTray();

  if (slots.length === 0) return null;

  return (
    <div
      role="region"
      aria-label={t("influencer.compareTray.title")}
      className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4"
    >
      <div className="border-border pointer-events-auto flex max-w-[calc(100vw-2rem)] flex-wrap items-center gap-3 rounded-full border bg-white py-1.5 pr-1.5 pl-4 shadow-lg">
        <div className="flex shrink-0 items-center gap-2">
          <Users2 className="text-muted-foreground size-4" />
          <span className="text-foreground text-sm font-semibold">
            {t("influencer.compareTray.title")}
          </span>
          <span className="text-muted-foreground text-xs">
            {slots.length}/{MAX_COMPARE_SLOTS}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {slots.map((slot) => (
            <div
              key={slot.slug}
              className="border-border bg-background flex items-center gap-1.5 rounded-full border p-0.5"
            >
              <Avatar className="size-6 shrink-0">
                <AvatarImage src={slot.avatarUrl} alt={slot.username} />
                <AvatarFallback className="text-[10px] font-semibold">
                  {initialsOf(slot.username)}
                </AvatarFallback>
              </Avatar>
              <span
                className="text-foreground max-w-[140px] truncate text-xs font-medium"
                title={`@${slot.username}`}
              >
                @{slot.username}
              </span>
              <button
                type="button"
                onClick={() => remove(slot.slug)}
                aria-label={t("common.remove")}
                className="text-muted-foreground hover:bg-muted hover:text-foreground flex size-5 shrink-0 items-center justify-center rounded-full transition"
              >
                <X className="size-3" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Button variant="outline" size="sm" onClick={clear} className="rounded-full">
            {t("influencer.compareTray.clear")}
          </Button>
          <Button
            size="sm"
            className="rounded-full"
            onClick={() => navigate(ROUTES.CompareInfluencers)}
            disabled={slots.length < 2}
          >
            {t("influencer.compareTray.view", { count: slots.length })}
          </Button>
        </div>
      </div>
    </div>
  );
}
