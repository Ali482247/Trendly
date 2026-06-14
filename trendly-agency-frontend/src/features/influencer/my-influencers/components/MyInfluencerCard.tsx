import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Briefcase, FolderPlus, FolderOpen, MoreHorizontal, Trash2, ExternalLink } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/DropdownMenu";
import { PlatformIcon } from "@/shared/components/PlatformIcon";
import { campaignDetailUrl } from "@/shared/constants/routes";
import type { Influencer } from "@/features/influencer/types";

interface FolderRef {
  id: string;
  name: string;
}

export interface CampaignRef {
  campaignId: string;
  campaignName: string;
}

function initialsOf(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "?"
  );
}

interface MyInfluencerCardProps {
  influencer: Influencer;
  folders: FolderRef[];
  memberFolderIds: Set<string>;
  campaigns: CampaignRef[];
  onAddToFolder: (folderId: string) => void;
  onRemoveFromFolder: (folderId: string) => void;
  onViewProfile?: () => void;
}

export function MyInfluencerCard({
  influencer,
  folders,
  memberFolderIds,
  campaigns,
  onAddToFolder,
  onRemoveFromFolder,
  onViewProfile,
}: MyInfluencerCardProps) {
  const { t } = useTranslation();
  const memberFolders = folders.filter((f) => memberFolderIds.has(f.id));
  const nonMemberFolders = folders.filter((f) => !memberFolderIds.has(f.id));

  return (
    <div className="border-border flex flex-col rounded-lg border bg-white transition-shadow hover:shadow-sm">
      <div className="border-border flex items-start gap-3 border-b p-4">
        <Avatar className="size-10 shrink-0">
          <AvatarImage src={influencer.avatarUrl} alt={influencer.name} />
          <AvatarFallback className="text-xs font-semibold">
            {initialsOf(influencer.name)}
          </AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="text-foreground truncate text-sm leading-[14px] font-semibold">
            {influencer.name}
          </p>
          <p className="text-muted-foreground truncate text-xs">{influencer.email}</p>
          {influencer.platforms.length > 0 ? (
            <div className="flex items-center gap-2 pt-1">
              {influencer.platforms.map((p) => (
                <PlatformIcon key={p} platform={p} />
              ))}
            </div>
          ) : null}
        </div>

        {onViewProfile ? (
          <button
            type="button"
            onClick={onViewProfile}
            className="text-muted-foreground hover:text-foreground border-border flex shrink-0 items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium transition hover:border-gray-300"
          >
            <ExternalLink className="size-3.5" />
            {t("influencer.viewProfile", "View profile")}
          </button>
        ) : memberFolderIds.size === 0 ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={t("myInfluencers.card.addToFolder")}
                className="text-muted-foreground hover:bg-muted hover:text-foreground flex size-8 shrink-0 items-center justify-center rounded-md border border-dashed transition"
              >
                <FolderPlus className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[180px]">
              {folders.length === 0 ? (
                <DropdownMenuItem disabled>{t("myInfluencers.card.noFolders")}</DropdownMenuItem>
              ) : (
                folders.map((f) => (
                  <DropdownMenuItem key={f.id} onClick={() => onAddToFolder(f.id)}>
                    <FolderPlus className="size-4" />
                    <span className="truncate">{f.name}</span>
                  </DropdownMenuItem>
                ))
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={t("common.action")}
              className="text-muted-foreground hover:bg-muted hover:text-foreground flex size-8 shrink-0 items-center justify-center rounded-md transition"
            >
              <MoreHorizontal className="size-4" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[240px]">
            {memberFolders.length > 0 && (
              <>
                <DropdownMenuLabel>{t("myInfluencers.card.inFolders")}</DropdownMenuLabel>
                {memberFolders.map((f) => (
                  <DropdownMenuItem
                    key={f.id}
                    className="text-destructive focus:text-destructive focus:bg-destructive/10"
                    onClick={() => onRemoveFromFolder(f.id)}
                  >
                    <Trash2 className="size-4" />
                    <span className="truncate">{f.name}</span>
                  </DropdownMenuItem>
                ))}
                {nonMemberFolders.length > 0 && <DropdownMenuSeparator />}
              </>
            )}
            {nonMemberFolders.length > 0 && (
              <>
                <DropdownMenuLabel>{t("myInfluencers.card.addToFolder")}</DropdownMenuLabel>
                {nonMemberFolders.map((f) => (
                  <DropdownMenuItem key={f.id} onClick={() => onAddToFolder(f.id)}>
                    <FolderPlus className="size-4" />
                    <span className="truncate">{f.name}</span>
                  </DropdownMenuItem>
                ))}
              </>
            )}
            {folders.length === 0 && (
              <DropdownMenuItem disabled>{t("myInfluencers.card.noFolders")}</DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        )}
      </div>

      <div className="flex w-full flex-col gap-3 p-4">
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
      </div>

      {campaigns.length > 0 ? (
        <div className="border-border flex flex-col gap-1.5 border-t px-4 pt-3 pb-4">
          <div className="text-muted-foreground flex items-center gap-1.5 text-xs font-medium">
            <Briefcase className="size-3.5" />
            {t("myInfluencers.card.workedInCampaigns")}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {campaigns.map((c) => (
              <Link
                key={c.campaignId}
                to={campaignDetailUrl(c.campaignId)}
                className="border-border bg-background text-foreground hover:border-primary hover:text-primary inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors"
              >
                {c.campaignName}
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      {memberFolders.length > 0 ? (
        <div className="border-border flex flex-wrap items-center gap-1.5 border-t px-4 py-3">
          {memberFolders.map((f) => (
            <span
              key={f.id}
              className="text-muted-foreground bg-muted/60 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
            >
              <FolderOpen className="size-3" />
              {f.name}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
