import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronRight, Folder, Loader2, Pencil, Plus, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/ui/Button";
import { FilterToolbar } from "@/shared/components/FilterToolbar";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";
import { useCurrentUserQuery } from "@/shared/hooks/useCurrentUser";
import { useApiErrorMessage } from "@/shared/api/error-messages";
import { cn } from "@/shared/utils";
import { MyInfluencerCard } from "@/features/influencer/my-influencers/components/MyInfluencerCard";
import type { CampaignRef } from "@/features/influencer/my-influencers/components/MyInfluencerCard";
import {
  FolderEditorDialog,
  DeleteFolderDialog,
} from "@/features/influencer/my-influencers/components/FolderDialogs";
import { AddInfluencersToFolderDialog } from "@/features/influencer/my-influencers/components/AddInfluencersToFolderDialog";
import {
  useFoldersQuery,
  useFolderItemsQuery,
  useCreateFolderMutation,
  useRenameFolderMutation,
  useDeleteFolderMutation,
  useAddFolderItemMutation,
  useRemoveFolderItemMutation,
  useSetFolderItemsMutation,
} from "@/features/influencer/api/folders";
import { summaryToInfluencer } from "@/features/influencer/api/endpoints";
import { useBrandCollaboratorsQuery } from "@/features/influencer/api/collaborators";
import type { InfluencerFolderDto } from "@/shared/api/backend";
import type { Influencer } from "@/features/influencer/types";
import { myInfluencerDetailUrl } from "@/shared/constants/routes";

type SortKey = "name" | "engagement" | "campaigns";

interface UiEntry {
  influencerProfileId: string;
  influencer: Influencer;
  folderIds: Set<string>;
  campaigns: CampaignRef[];
}

export function MyInfluencersPage() {
  const { t } = useTranslation();
  const resolveError = useApiErrorMessage();
  const navigate = useNavigate();
  useDocumentTitle(t("myInfluencers.title"));

  const currentUser = useCurrentUserQuery();
  const brandId = currentUser.data?.brandMemberships?.[0]?.brandProfileId ?? null;

  const foldersQuery = useFoldersQuery(brandId);
  const itemsQuery = useFolderItemsQuery(brandId, null);
  const collaboratorsQuery = useBrandCollaboratorsQuery(Boolean(brandId));

  const createFolder = useCreateFolderMutation(brandId);
  const renameFolder = useRenameFolderMutation(brandId);
  const deleteFolder = useDeleteFolderMutation(brandId);
  const addItem = useAddFolderItemMutation(brandId);
  const removeItem = useRemoveFolderItemMutation(brandId);
  const setItems = useSetFolderItemsMutation(brandId);

  const folders: InfluencerFolderDto[] = foldersQuery.data ?? [];
  const folderItems = itemsQuery.data ?? [];
  const collaborators = collaboratorsQuery.data ?? [];

  const allEntries: UiEntry[] = useMemo(() => {
    const byId = new Map<string, UiEntry>();

    for (const c of collaborators) {
      byId.set(c.influencerProfileId, {
        influencerProfileId: c.influencerProfileId,
        influencer: c.influencer,
        folderIds: new Set(),
        campaigns: c.campaigns,
      });
    }

    for (const it of folderItems) {
      const existing = byId.get(it.influencerProfileId);
      if (existing) {
        if (it.folderId) existing.folderIds.add(it.folderId);
        continue;
      }
      byId.set(it.influencerProfileId, {
        influencerProfileId: it.influencerProfileId,
        influencer: summaryToInfluencer(it.influencer),
        folderIds: it.folderId ? new Set([it.folderId]) : new Set(),
        campaigns: [],
      });
    }

    return Array.from(byId.values());
  }, [collaborators, folderItems]);

  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortKey>("name");
  const [folderEditor, setFolderEditor] = useState<
    { mode: "create" } | { mode: "edit"; folder: InfluencerFolderDto } | null
  >(null);
  const [folderToDelete, setFolderToDelete] = useState<InfluencerFolderDto | null>(null);
  const [addInfluencersOpen, setAddInfluencersOpen] = useState(false);

  // All influencers pool for "add to folder" modal
  const allAvailableInfluencers = useMemo<Influencer[]>(() => {
    const byId = new Map<string, Influencer>();
    for (const c of collaborators) {
      byId.set(c.influencerProfileId, c.influencer);
    }
    for (const it of folderItems) {
      if (!byId.has(it.influencerProfileId)) {
        byId.set(it.influencerProfileId, summaryToInfluencer(it.influencer));
      }
    }
    return Array.from(byId.values());
  }, [collaborators, folderItems]);

  // Profile IDs currently in the active folder
  const activeFolderProfileIds = useMemo<Set<string>>(() => {
    if (!activeFolderId) return new Set();
    return new Set(
      folderItems
        .filter((it) => it.folderId === activeFolderId)
        .map((it) => it.influencerProfileId)
    );
  }, [activeFolderId, folderItems]);

  const visible = useMemo(() => {
    let list: UiEntry[] =
      activeFolderId === null
        ? allEntries
        : allEntries.filter((e) => e.folderIds.has(activeFolderId));

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (e) =>
          e.influencer.name.toLowerCase().includes(q) ||
          e.influencer.email.toLowerCase().includes(q) ||
          e.influencer.username.toLowerCase().includes(q)
      );
    }
    list = [...list].sort((a, b) => {
      switch (sortBy) {
        case "engagement":
          return b.influencer.engagement - a.influencer.engagement;
        case "campaigns":
          return b.campaigns.length - a.campaigns.length;
        case "name":
        default:
          return a.influencer.name.localeCompare(b.influencer.name);
      }
    });
    return list;
  }, [allEntries, activeFolderId, search, sortBy]);

  async function handleCreateFolder(name: string) {
    try {
      await createFolder.mutateAsync(name);
      toast.success(t("myInfluencers.toasts.folderCreated"));
    } catch (err) {
      toast.error(resolveError(err));
    }
  }

  async function handleRenameFolder(folderId: string, name: string) {
    try {
      await renameFolder.mutateAsync({ folderId, name });
      toast.success(t("myInfluencers.toasts.folderRenamed"));
    } catch (err) {
      toast.error(resolveError(err));
    }
  }

  async function handleDeleteFolder(folderId: string) {
    try {
      await deleteFolder.mutateAsync(folderId);
      toast.success(t("myInfluencers.toasts.folderDeleted"));
      if (activeFolderId === folderId) setActiveFolderId(null);
    } catch (err) {
      toast.error(resolveError(err));
    }
  }

  async function handleAddToFolder(profileId: string, folderId: string) {
    try {
      await addItem.mutateAsync({ folderId, influencerProfileId: profileId });
    } catch (err) {
      toast.error(resolveError(err));
    }
  }

  async function handleRemoveFromFolder(profileId: string, folderId: string) {
    try {
      await removeItem.mutateAsync({ folderId, influencerProfileId: profileId });
    } catch (err) {
      toast.error(resolveError(err));
    }
  }

  async function handleSetFolderItems(profileIds: string[]) {
    if (!activeFolderId) return;
    try {
      await setItems.mutateAsync({ folderId: activeFolderId, influencerProfileIds: profileIds });
      toast.success(t("myInfluencers.toasts.folderUpdated", "Folder updated"));
    } catch (err) {
      toast.error(resolveError(err));
    }
  }

  const isLoading = foldersQuery.isPending || itemsQuery.isPending || collaboratorsQuery.isPending;

  if (!brandId && !currentUser.isPending) {
    return (
      <div className="flex h-full items-center justify-center bg-white p-12">
        <p className="text-muted-foreground text-sm">{t("myInfluencers.noBrand")}</p>
      </div>
    );
  }

  return (
    <div className="flex h-full overflow-hidden bg-white">
      <FoldersPanel
        folders={folders}
        activeFolderId={activeFolderId}
        onSelect={setActiveFolderId}
        onCreate={() => setFolderEditor({ mode: "create" })}
        onEdit={(folder) => setFolderEditor({ mode: "edit", folder })}
        onDelete={setFolderToDelete}
      />

      <div className="flex flex-1 flex-col overflow-y-auto px-8 py-6">
        <div className="flex flex-col gap-6">
          <nav className="text-muted-foreground flex items-center gap-2 text-sm">
            <span>{t("sidebar.influencers")}</span>
            <ChevronRight className="size-4" />
            <span className="text-foreground font-medium">{t("myInfluencers.title")}</span>
          </nav>

          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-2">
              <h1 className="text-foreground text-3xl leading-none font-bold tracking-tight">
                {activeFolderId
                  ? (folders.find((f) => f.id === activeFolderId)?.name ?? t("myInfluencers.title"))
                  : t("myInfluencers.title")}
              </h1>
              <p className="text-muted-foreground text-base">{t("myInfluencers.subtitle")}</p>
            </div>
            {activeFolderId && (
              <Button
                size="sm"
                className="shrink-0 bg-gray-900 text-white hover:bg-gray-800"
                onClick={() => setAddInfluencersOpen(true)}
              >
                <UserPlus className="size-4" />
                {t("myInfluencers.addInfluencers", "Add influencers")}
              </Button>
            )}
          </div>

          <FilterToolbar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder={t("myInfluencers.searchPlaceholder")}
            hasActiveFilters={!!search}
            onReset={() => setSearch("")}
            filters={[
              {
                id: "sort",
                placeholder: t("myInfluencers.sortBy"),
                value: sortBy,
                onChange: (v) => setSortBy((v ?? "name") as SortKey),
                clearable: false,
                options: [
                  { value: "name", label: t("myInfluencers.sort.name") },
                  { value: "engagement", label: t("myInfluencers.sort.engagement") },
                  { value: "campaigns", label: t("myInfluencers.sort.campaigns") },
                ],
              },
            ]}
          />

          {isLoading ? (
            <div className="text-muted-foreground flex items-center justify-center gap-2 p-12 text-sm">
              <Loader2 className="size-4 animate-spin" />
              {t("common.loading")}
            </div>
          ) : visible.length === 0 ? (
            <div className="border-border text-muted-foreground flex flex-col items-center gap-2 rounded-lg border border-dashed p-12 text-center">
              <Folder className="size-8" />
              <p className="text-sm">{t("myInfluencers.empty")}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {visible.map((entry) => (
                <MyInfluencerCard
                  key={entry.influencerProfileId}
                  influencer={entry.influencer}
                  folders={folders.map((f) => ({ id: f.id, name: f.name }))}
                  memberFolderIds={entry.folderIds}
                  campaigns={entry.campaigns}
                  onAddToFolder={(folderId) =>
                    handleAddToFolder(entry.influencerProfileId, folderId)
                  }
                  onRemoveFromFolder={(folderId) =>
                    handleRemoveFromFolder(entry.influencerProfileId, folderId)
                  }
                  onViewProfile={() =>
                    navigate(myInfluencerDetailUrl(entry.influencerProfileId), {
                      state: {
                        name: entry.influencer.name,
                        avatarUrl: entry.influencer.avatarUrl,
                        username: entry.influencer.username,
                      },
                    })
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <FolderEditorDialog
        open={folderEditor !== null}
        mode={folderEditor?.mode ?? "create"}
        initialName={folderEditor?.mode === "edit" ? folderEditor.folder.name : ""}
        onOpenChange={(open) => !open && setFolderEditor(null)}
        onSubmit={(name) => {
          if (!folderEditor) return;
          if (folderEditor.mode === "create") void handleCreateFolder(name);
          else void handleRenameFolder(folderEditor.folder.id, name);
        }}
      />

      <DeleteFolderDialog
        open={folderToDelete !== null}
        onOpenChange={(open) => !open && setFolderToDelete(null)}
        onConfirm={() => {
          if (folderToDelete) void handleDeleteFolder(folderToDelete.id);
          setFolderToDelete(null);
        }}
      />

      <AddInfluencersToFolderDialog
        open={addInfluencersOpen}
        onOpenChange={setAddInfluencersOpen}
        allInfluencers={allAvailableInfluencers}
        currentProfileIds={activeFolderProfileIds}
        onSave={handleSetFolderItems}
        isSaving={setItems.isPending}
      />
    </div>
  );
}

interface FoldersPanelProps {
  folders: InfluencerFolderDto[];
  activeFolderId: string | null;
  onSelect: (id: string | null) => void;
  onCreate: () => void;
  onEdit: (folder: InfluencerFolderDto) => void;
  onDelete: (folder: InfluencerFolderDto) => void;
}

function FoldersPanel({
  folders,
  activeFolderId,
  onSelect,
  onCreate,
  onEdit,
  onDelete,
}: FoldersPanelProps) {
  const { t } = useTranslation();

  return (
    <aside className="border-border flex w-[260px] shrink-0 flex-col border-r bg-white">
      <div className="border-border flex items-center justify-between gap-2 border-b px-5 py-5">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-foreground text-lg font-bold">{t("myInfluencers.folders.title")}</h2>
          <p className="text-muted-foreground text-xs">
            {t("myInfluencers.folders.count", { count: folders.length + 1 })}
          </p>
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={onCreate}
          aria-label={t("myInfluencers.folders.create")}
          className="size-8"
        >
          <Plus className="size-4" />
        </Button>
      </div>

      <div className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
        <FolderRow
          label={t("myInfluencers.folders.all")}
          active={activeFolderId === null}
          onClick={() => onSelect(null)}
        />
        {folders.map((f) => (
          <FolderRow
            key={f.id}
            label={f.name}
            active={activeFolderId === f.id}
            onClick={() => onSelect(f.id)}
            onEdit={() => onEdit(f)}
            onDelete={() => onDelete(f)}
          />
        ))}
      </div>
    </aside>
  );
}

interface FolderRowProps {
  label: string;
  active: boolean;
  onClick: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

function FolderRow({ label, active, onClick, onEdit, onDelete }: FolderRowProps) {
  const { t } = useTranslation();

  return (
    <div
      className={cn(
        "group flex items-center gap-2 rounded-md px-3 py-2 transition",
        active ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted/60"
      )}
    >
      <button
        type="button"
        onClick={onClick}
        className="flex min-w-0 flex-1 items-center gap-2 text-left text-sm font-medium"
      >
        <Folder
          className={cn("size-4 shrink-0", active ? "text-primary" : "text-muted-foreground")}
        />
        <span className="truncate">{label}</span>
      </button>
      {onEdit && onDelete ? (
        <div className="flex shrink-0 items-center gap-1 opacity-0 transition group-hover:opacity-100">
          <button
            type="button"
            onClick={onEdit}
            aria-label={t("myInfluencers.folders.rename")}
            className="text-muted-foreground hover:text-foreground flex size-6 items-center justify-center rounded transition"
          >
            <Pencil className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={t("myInfluencers.folders.delete")}
            className="text-muted-foreground hover:text-destructive flex size-6 items-center justify-center rounded transition"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
