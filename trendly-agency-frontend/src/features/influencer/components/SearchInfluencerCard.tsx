import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FolderPlus, MoreHorizontal, Trash2, FolderOpen } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "@/shared/ui/DropdownMenu";
import { PlatformIcon } from "@/shared/components/PlatformIcon";
import { influencerDetailUrl } from "@/shared/constants/routes";
import { getInitials } from "@/shared/utils/get-initials";
import type { Influencer } from "@/features/influencer/types";

interface FolderRef {
  id: string;
  name: string;
}

interface SearchInfluencerCardProps {
  influencer: Influencer;
  folders: FolderRef[];
  memberFolderIds: Set<string>;
  campaigns?: { campaignId: string; campaignName: string }[];
  onAddToFolder: (folderId: string) => void;
  onRemoveFromFolder: (folderId: string) => void;
}

export function SearchInfluencerCard({
  influencer,
  folders,
  memberFolderIds,
  campaigns = [],
  onAddToFolder,
  onRemoveFromFolder,
}: SearchInfluencerCardProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isInFolder = memberFolderIds.size > 0;
  const memberFolders = folders.filter((f) => memberFolderIds.has(f.id));
  const nonMemberFolders = folders.filter((f) => !memberFolderIds.has(f.id));
  const initials = getInitials(influencer.name);

  function handleViewProfile() {
    const slug = influencer.slug ?? influencer.id;
    if (slug) navigate(influencerDetailUrl(slug));
  }

  return (
    <div className="border-border flex flex-col rounded-lg border bg-white transition-shadow hover:shadow-sm">
      <div className="border-border flex items-start gap-3 border-b p-4">
        <Avatar className="size-10 shrink-0">
          <AvatarImage src={influencer.avatarUrl} alt={influencer.name} />
          <AvatarFallback className="text-xs font-semibold">{initials}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p
            className="text-foreground cursor-pointer truncate text-sm font-semibold hover:underline"
            onClick={handleViewProfile}
          >
            {influencer.name}
          </p>
          <p className="text-muted-foreground truncate text-xs">{influencer.email}</p>
          {influencer.platforms.length > 0 && (
            <div className="flex items-center gap-2 pt-1">
              {influencer.platforms.map((p) => (
                <PlatformIcon key={p} platform={p} />
              ))}
            </div>
          )}
        </div>

        {isInFolder ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="text-muted-foreground hover:bg-muted hover:text-foreground flex size-8 shrink-0 items-center justify-center rounded-md transition"
              >
                <MoreHorizontal className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[200px]">
              {memberFolders.map((f) => (
                <DropdownMenuItem
                  key={f.id}
                  className="text-destructive focus:text-destructive focus:bg-destructive/10"
                  onClick={() => onRemoveFromFolder(f.id)}
                >
                  <Trash2 className="size-4" />
                  {t("myInfluencers.card.removeFromFolder", "Remove from folder")}
                </DropdownMenuItem>
              ))}
              {nonMemberFolders.length > 0 && (
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <FolderPlus className="size-4" />
                    {t("myInfluencers.card.changeFolder", "Change folder")}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    {nonMemberFolders.map((f) => (
                      <DropdownMenuItem
                        key={f.id}
                        onClick={() => {
                          memberFolders.forEach((mf) => onRemoveFromFolder(mf.id));
                          onAddToFolder(f.id);
                        }}
                      >
                        {f.name}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="text-muted-foreground hover:bg-muted hover:text-foreground flex size-8 shrink-0 items-center justify-center rounded-md border border-dashed transition"
              >
                <FolderPlus className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[180px]">
              {folders.length === 0 ? (
                <DropdownMenuItem disabled>
                  {t("myInfluencers.card.noFolders", "No folders yet")}
                </DropdownMenuItem>
              ) : (
                folders.map((f) => (
                  <DropdownMenuItem key={f.id} onClick={() => onAddToFolder(f.id)}>
                    {f.name}
                  </DropdownMenuItem>
                ))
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
        {memberFolders.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {memberFolders.map((f) => (
              <span
                key={f.id}
                className="text-muted-foreground inline-flex items-center gap-1 text-xs"
              >
                <FolderOpen className="size-3 shrink-0" />
                {f.name}
                {influencer.rating > 0 && (
                  <span className="ml-1 text-amber-500">★{influencer.rating.toFixed(1)}</span>
                )}
                {influencer.fasScore > 0 && (
                  <span className="ml-1">FAS {influencer.fasScore.toFixed(1)}</span>
                )}
              </span>
            ))}
          </div>
        )}
      </div>

      {campaigns.length > 0 && (
        <div className="border-border flex flex-col gap-1 border-t px-4 pt-3 pb-4">
          <p className="text-muted-foreground text-xs font-medium">
            {t("myInfluencers.card.workedInCampaigns", "Active projects")}
          </p>
          <p className="text-foreground text-xs">{campaigns.map((c) => c.campaignName).join(", ")}</p>
        </div>
      )}
    </div>
  );
}
