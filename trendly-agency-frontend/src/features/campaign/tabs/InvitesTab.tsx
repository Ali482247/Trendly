import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Search, Loader2, SearchX, MailPlus, AlertCircle, Clock } from "lucide-react";
import { EmptyState, LoadingState } from "@/shared/components/EmptyState";
import { FilterToolbar } from "@/shared/components/FilterToolbar";
import { Input } from "@/shared/ui/Input";
import { Button } from "@/shared/ui/Button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/shared/ui/Dialog";
import {
  useCampaignInvitesQuery,
  useSendInvitesMutation,
  useCancelInviteMutation,
} from "@/features/campaign/api/campaign-queries";
import { useInfluencerSearchQuery } from "@/features/influencer/api/queries";
import { InfluencerSource } from "@/features/influencer/types";
import type { Influencer } from "@/features/influencer/types";
import { InviteStatus } from "@/features/campaign/types";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { InfluencerCard } from "@/features/influencer/components/InfluencerCard";
import { useApiErrorMessage } from "@/shared/api/error-messages";
import { usePopularInfluencersQuery } from "@/features/influencer/api/queries";

interface SendInviteModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  campaignId: string;
}

function SendInviteModal({ open, onOpenChange, campaignId }: SendInviteModalProps) {
  const { t } = useTranslation();
  const resolveError = useApiErrorMessage();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const debouncedSearch = useDebouncedValue(searchQuery, 400);
  const hasSearch = debouncedSearch.length >= 2;
  const {
    data: searchResults = [],
    isLoading: searching,
    isError: searchFailed,
  } = useInfluencerSearchQuery({ searchText: debouncedSearch }, hasSearch);
  const {
    data: defaultInfluencers = [],
    isLoading: defaultsLoading,
    isError: defaultsFailed,
  } = usePopularInfluencersQuery(8);
  const [selectedByKey, setSelectedByKey] = useState<Map<string, Influencer>>(new Map());
  const sendInvites = useSendInvitesMutation(campaignId);

  function toggleSelection(inf: Influencer) {
    const key = inf.id;
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
    setSelectedByKey((prev) => {
      const next = new Map(prev);
      if (next.has(key)) next.delete(key);
      else next.set(key, inf);
      return next;
    });
  }

  function handleInvite() {
    if (selectedIds.size === 0) return;
    const picks = [...selectedIds].map((id) => {
      const inf = selectedByKey.get(id);
      return {
        influencerProfileId: inf?.influencerId ?? null,
        influencerUserId: inf?.userId ?? null,
        instagramUsername: inf?.username ?? null,
      };
    });
    sendInvites.mutate(picks, {
      onSuccess: (response) => {
        if (response.details.length > 0) {
          toast.warning(response.details.join("; "));
        } else {
          toast.success(t("campaign.invites.invitesSent", "Invites sent"));
        }
        setSelectedIds(new Set());
        setSelectedByKey(new Map());
        setSearchQuery("");
        onOpenChange(false);
      },
      onError: (err: unknown) => toast.error(resolveError(err)),
    });
  }

  const showingDefaults = !hasSearch;
  const isLoadingList = showingDefaults ? defaultsLoading : searching;
  const listFailed = showingDefaults ? defaultsFailed : searchFailed;
  const displayResults: Influencer[] = showingDefaults
    ? Array.isArray(defaultInfluencers)
      ? defaultInfluencers
      : []
    : Array.isArray(searchResults)
      ? searchResults
      : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 sm:max-w-2xl">
        <DialogHeader className="px-6 pt-6">
          <DialogTitle className="text-xl font-semibold">
            {t("campaign.invites.sendInvite")}
          </DialogTitle>
        </DialogHeader>

        <div className="px-6">
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              uiSize="md"
              placeholder={t("campaign.invites.searchPlaceholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="max-h-[420px] overflow-y-auto px-6 pb-2">
          {showingDefaults && (
            <p className="text-muted-foreground pb-3 text-xs">
              {t("campaign.invites.suggestedInfluencers", "Suggested influencers")}
            </p>
          )}
          {isLoadingList ? (
            <LoadingState size="inline" />
          ) : listFailed ? (
            <EmptyState
              icon={AlertCircle}
              title={t("campaign.invites.searchFailed", "Search failed. Please try again.")}
              size="inline"
            />
          ) : displayResults.length === 0 ? (
            <EmptyState icon={SearchX} title={t("campaign.invites.notFound")} size="inline" />
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {displayResults.map((inf) => (
                <InfluencerCard
                  key={inf.id}
                  influencer={inf}
                  selectable
                  selected={selectedIds.has(inf.id)}
                  onToggleSelect={() => toggleSelection(inf)}
                  hideAction
                />
              ))}
            </div>
          )}
        </div>

        <div className="px-6 pb-6">
          <Button
            className="bg-primary hover:bg-primary/90 h-10 w-full rounded-md text-sm font-medium text-white disabled:opacity-50"
            disabled={selectedIds.size === 0 || sendInvites.isPending}
            onClick={handleInvite}
          >
            {sendInvites.isPending ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
            {t("campaign.invites.invite")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function EmptyInvites() {
  const { t } = useTranslation();
  return (
    <EmptyState
      icon={MailPlus}
      title={t("campaign.invites.emptyTitle")}
      description={t("campaign.invites.emptyDescription")}
    />
  );
}

type Translator = ReturnType<typeof useTranslation>["t"];

function inviteStatusLabel(status: InviteStatus | undefined, t: Translator): string {
  switch (status) {
    case InviteStatus.Accepted:
      return t("campaign.invites.statusAccepted", "Accepted");
    case InviteStatus.Declined:
      return t("campaign.invites.statusDeclined", "Declined");
    case InviteStatus.Withdrawn:
      return t("campaign.invites.statusWithdrawn", "Cancelled");
    case InviteStatus.Completed:
      return t("campaign.invites.statusCompleted", "Completed");
    case InviteStatus.Pending:
    default:
      return t("campaign.invites.statusPending", "Pending");
  }
}

function inviteStatusTone(status: InviteStatus | undefined): string {
  switch (status) {
    case InviteStatus.Accepted:
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case InviteStatus.Declined:
      return "border-red-200 bg-red-50 text-red-700";
    case InviteStatus.Withdrawn:
      return "border-gray-200 bg-gray-50 text-gray-600";
    case InviteStatus.Completed:
      return "border-blue-200 bg-blue-50 text-blue-700";
    case InviteStatus.Pending:
    default:
      return "border-amber-200 bg-amber-50 text-amber-700";
  }
}

const FOLLOWERS_THRESHOLDS = new Map<string, number>([
  ["1k", 1_000],
  ["10k", 10_000],
  ["100k", 100_000],
  ["1M", 1_000_000],
]);

interface InvitesTabProps {
  campaignId: string;
}

export function InvitesTab({ campaignId }: InvitesTabProps) {
  const { t } = useTranslation();
  const resolveError = useApiErrorMessage();
  const { data: invites = [], isLoading } = useCampaignInvitesQuery(campaignId);
  const cancelInviteMutation = useCancelInviteMutation(campaignId);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const [platformFilter, setPlatformFilter] = useState<string | undefined>(undefined);
  const [followersFilter, setFollowersFilter] = useState<string | undefined>(undefined);
  const [priceFilter, setPriceFilter] = useState<string | undefined>(undefined);
  const [modalOpen, setModalOpen] = useState(false);

  const hasActiveFilters =
    !!searchQuery || !!statusFilter || !!platformFilter || !!followersFilter || !!priceFilter;

  function resetFilters() {
    setSearchQuery("");
    setStatusFilter(undefined);
    setPlatformFilter(undefined);
    setFollowersFilter(undefined);
    setPriceFilter(undefined);
  }

  const filtered = useMemo(() => {
    return invites.filter((inv) => {
      const inf = inv.influencer;
      if (!inf) return false;

      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const nameMatch = (inf.name ?? "").toLowerCase().includes(q);
        const usernameMatch = (inf.username ?? "").toLowerCase().includes(q);
        if (!nameMatch && !usernameMatch) return false;
      }

      if (statusFilter && inv.status !== statusFilter) return false;

      if (platformFilter) {
        const hasPlatform = inf.platforms?.some(
          (p) => p.toLowerCase() === platformFilter.toLowerCase()
        );
        if (!hasPlatform) return false;
      }

      if (followersFilter) {
        const threshold = FOLLOWERS_THRESHOLDS.get(followersFilter) ?? 0;
        if ((inf.followerCount ?? 0) < threshold) return false;
      }

      return true;
    });
  }, [invites, searchQuery, statusFilter, platformFilter, followersFilter]);

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <div className="flex flex-col gap-5 px-8 py-4">
      <FilterToolbar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder={t("campaign.invites.searchPlaceholder")}
        hasActiveFilters={hasActiveFilters}
        onReset={resetFilters}
        filters={[
          {
            id: "status",
            placeholder: t("campaign.invites.status"),
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: "Pending", label: t("campaign.invites.pending") },
              { value: "Accepted", label: t("campaign.invites.accepted") },
              { value: "Declined", label: t("campaign.invites.declined") },
              { value: "Withdrawn", label: t("campaign.invites.statusWithdrawn") },
            ],
          },
          {
            id: "platform",
            placeholder: t("campaign.invites.platform"),
            value: platformFilter,
            onChange: setPlatformFilter,
            options: [
              { value: "Instagram", label: t("campaign.platform.instagram") },
              { value: "TikTok", label: t("campaign.platform.tiktok") },
              { value: "Facebook", label: t("campaign.platform.facebook") },
              { value: "LinkedIn", label: t("campaign.invites.linkedIn") },
            ],
          },
          {
            id: "followers",
            placeholder: t("campaign.invites.followers"),
            value: followersFilter,
            onChange: setFollowersFilter,
            options: [
              { value: "1k", label: t("campaign.invites.followers1k") },
              { value: "10k", label: t("campaign.invites.followers10k") },
              { value: "100k", label: t("campaign.invites.followers100k") },
              { value: "1M", label: t("campaign.invites.followers1M") },
            ],
          },
          {
            id: "price",
            placeholder: t("campaign.invites.price"),
            value: priceFilter,
            onChange: setPriceFilter,
            options: [
              { value: "low", label: t("campaign.invites.low") },
              { value: "medium", label: t("campaign.invites.medium") },
              { value: "high", label: t("campaign.invites.high") },
            ],
          },
        ]}
        trailing={
          <Button className="h-10" onClick={() => setModalOpen(true)}>
            {t("campaign.invites.sendInvite")}
          </Button>
        }
      />

      {filtered.length === 0 ? (
        <EmptyInvites />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((inv) => {
            const inf = inv.influencer;
            const inviteId = inv.inviteId;
            const canCancel = inv.status === InviteStatus.Pending && Boolean(inviteId);
            const statusLabel = inviteStatusLabel(inv.status, t);
            const statusTone = inviteStatusTone(inv.status);
            const slug = inf?.influencerId ?? inf?.username ?? inviteId ?? "";
            const source = inf?.isRegistered
              ? InfluencerSource.Registered
              : InfluencerSource.External;
            const influencerView: Influencer = {
              id: slug,
              slug,
              userId: inf?.influencerId ?? null,
              influencerId: null,
              username: inf?.username ?? "",
              name: inf?.name ?? inf?.username ?? "",
              email: inf?.email ?? (inf?.username ? `@${inf.username}` : ""),
              avatarUrl: inf?.avatarUrl,
              platforms: inf?.platforms ?? [],
              price: inf?.price ?? 0,
              engagement: inf?.engagementRate ?? 0,
              outreach: inf?.outreach ?? 0,
              rating: inf?.rating ?? 0,
              fasScore: inf?.fasScore ?? 0,
              followers: inf?.followerCount ?? 0,
              priceForPost: inf?.price ?? 0,
              categories: [],
              source,
            };
            const footer = (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground text-xs font-medium">
                    {t("campaign.invites.inviteStatus", "Invite status")}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${statusTone}`}
                  >
                    {inv.status === InviteStatus.Pending ? <Clock className="size-3" /> : null}
                    {statusLabel}
                  </span>
                </div>
                {canCancel && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:text-destructive hover:bg-destructive/5 w-full"
                    disabled={cancelInviteMutation.isPending}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!inviteId) return;
                      cancelInviteMutation.mutate(inviteId, {
                        onSuccess: () =>
                          toast.success(t("campaign.invites.cancelSuccess", "Invite cancelled")),
                        onError: (err: unknown) => toast.error(resolveError(err)),
                      });
                    }}
                  >
                    {cancelInviteMutation.isPending ? (
                      <Loader2 className="mr-2 size-3 animate-spin" />
                    ) : null}
                    {t("campaign.invites.cancelInvite", "Cancel invite")}
                  </Button>
                )}
              </div>
            );
            return (
              <InfluencerCard
                key={inviteId ?? inf?.influencerId}
                influencer={influencerView}
                hideAction
                footer={footer}
              />
            );
          })}
        </div>
      )}

      <SendInviteModal open={modalOpen} onOpenChange={setModalOpen} campaignId={campaignId} />
    </div>
  );
}
