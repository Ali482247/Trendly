import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { BadgeCheck, UserPlus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { Checkbox } from "@/shared/ui/Checkbox";
import { Button } from "@/shared/ui/Button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/Tooltip";
import { InfluencerSource } from "@/features/influencer/types";
import type { Influencer } from "@/features/influencer/types";
import { PlatformIcon } from "@/shared/components/PlatformIcon";
import { influencerDetailUrl } from "@/shared/constants/routes";
import { getInitials } from "@/shared/utils/get-initials";

function SourceBadge({ source }: { source: Influencer["source"] }) {
  const { t } = useTranslation();
  const isExternal = source === InfluencerSource.External;
  const label = isExternal ? t("influencer.sourceExternal") : t("influencer.sourceRegistered");
  const Icon = isExternal ? UserPlus : BadgeCheck;
  const toneClass = isExternal
    ? "border-amber-200 bg-amber-50 text-amber-700"
    : "border-emerald-200 bg-emerald-50 text-emerald-700";
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${toneClass}`}
          aria-label={label}
        >
          <Icon className="size-3" aria-hidden />
          <span className="leading-none">{label}</span>
        </span>
      </TooltipTrigger>
      <TooltipContent side="top">
        {isExternal
          ? t("influencer.sourceExternalHint", "Discovered profile — not yet registered on Trendly")
          : t("influencer.sourceRegisteredHint", "Active Trendly user")}
      </TooltipContent>
    </Tooltip>
  );
}

interface InfluencerCardProps {
  influencer: Influencer;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: () => void;
  actionLabel?: string;
  onAction?: (influencer: Influencer) => void;
  hideAction?: boolean;
  footer?: ReactNode;
}

export function InfluencerCard({
  influencer,
  selectable,
  selected,
  onToggleSelect,
  actionLabel,
  onAction,
  hideAction,
  footer,
}: InfluencerCardProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const initials = getInitials(influencer.name);

  function handleCardClick() {
    if (selectable) onToggleSelect?.();
  }

  function handleActionClick(e: React.MouseEvent) {
    e.stopPropagation();
    if (onAction) {
      onAction(influencer);
      return;
    }
    const slug = influencer.slug ?? influencer.userId ?? influencer.username;
    if (slug) navigate(influencerDetailUrl(slug));
  }

  return (
    <div
      onClick={selectable ? handleCardClick : undefined}
      onKeyDown={
        selectable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onToggleSelect?.();
              }
            }
          : undefined
      }
      role={selectable ? "button" : undefined}
      tabIndex={selectable ? 0 : undefined}
      aria-pressed={selectable ? selected : undefined}
      className={`border-border flex flex-col rounded-lg border bg-white transition-shadow hover:shadow-sm ${
        selectable ? "cursor-pointer" : ""
      }`}
    >
      <div className="border-border flex items-start gap-3 border-b p-4">
        <Avatar className="size-10 shrink-0">
          <AvatarImage src={influencer.avatarUrl} alt={influencer.name} />
          <AvatarFallback className="text-xs font-semibold">{initials}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-2">
            <p className="text-foreground truncate text-sm leading-[14px] font-medium">
              {influencer.name}
            </p>
            <SourceBadge source={influencer.source} />
          </div>
          <p className="text-muted-foreground truncate text-xs">{influencer.email}</p>
        </div>
        {selectable && (
          <Checkbox
            checked={selected}
            onCheckedChange={() => onToggleSelect?.()}
            onClick={(e) => e.stopPropagation()}
            className="mt-0.5 shrink-0"
            aria-label={`Select ${influencer.name}`}
          />
        )}
      </div>

      <div className="flex w-full flex-1 flex-col gap-3 p-4">
        <div className="border-border flex items-center justify-between border-b border-dashed pb-1">
          <span className="text-muted-foreground text-sm">{t("influencer.price")}</span>
          <span className="text-foreground text-sm font-medium">
            {influencer.price > 0 ? `${influencer.price}%` : "-"}
          </span>
        </div>
        <div className="border-border flex items-center justify-between border-b border-dashed pb-1">
          <span className="text-muted-foreground text-sm">{t("influencer.engagement")}</span>
          <span className="text-foreground text-sm font-medium">
            {influencer.engagement > 0 ? `${(influencer.engagement * 100).toFixed(2)}%` : "-"}
          </span>
        </div>
        <div className="border-border flex items-center justify-between border-b border-dashed pb-1">
          <span className="text-muted-foreground text-sm">{t("influencer.outreach")}</span>
          <span className="text-foreground text-sm font-medium">
            {influencer.outreach > 0 ? `${influencer.outreach}%` : "-"}
          </span>
        </div>
        <div className="border-border flex items-center justify-between border-b border-dashed pb-1">
          <span className="text-muted-foreground text-sm">{t("campaign.invites.platforms")}</span>
          {influencer.platforms.length > 0 ? (
            <div className="flex items-center gap-2">
              {influencer.platforms.map((p) => (
                <PlatformIcon key={p} platform={p} />
              ))}
            </div>
          ) : (
            <span className="text-foreground text-sm font-medium">-</span>
          )}
        </div>
        {(influencer.rating > 0 || influencer.fasScore > 0) && (
          <div className="flex items-center gap-2 pt-1">
            {influencer.rating > 0 && (
              <span className="text-muted-foreground flex items-center gap-0.5 text-xs">
                <span className="text-amber-400">★</span>
                {influencer.rating.toFixed(1)}
              </span>
            )}
            {influencer.fasScore > 0 && (
              <span className="text-muted-foreground text-xs">
                FAS {influencer.fasScore.toFixed(1)}
              </span>
            )}
          </div>
        )}
      </div>

      {footer ? <div className={`px-4 ${hideAction ? "pb-4" : "pb-2"}`}>{footer}</div> : null}

      {!hideAction && (
        <div className="p-4 pt-2">
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={handleActionClick}
            type="button"
          >
            {actionLabel ?? t("influencer.open")}
          </Button>
        </div>
      )}
    </div>
  );
}
