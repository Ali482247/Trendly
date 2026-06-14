import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  influencerFolderApi,
  type InfluencerFolderDto,
  type InfluencerFolderItemDto,
} from "@/shared/api/backend";

export const folderKeys = {
  all: ["influencer-folders"] as const,
  list: (brandId: string) => [...folderKeys.all, "list", brandId] as const,
  items: (brandId: string, folderId: string | null) =>
    [...folderKeys.all, "items", brandId, folderId ?? "all"] as const,
};

export function useFoldersQuery(brandId: string | null | undefined) {
  return useQuery<InfluencerFolderDto[]>({
    queryKey: folderKeys.list(brandId ?? ""),
    queryFn: () => influencerFolderApi.list(brandId!),
    enabled: Boolean(brandId),
  });
}

export function useFolderItemsQuery(brandId: string | null | undefined, folderId: string | null) {
  return useQuery<InfluencerFolderItemDto[]>({
    queryKey: folderKeys.items(brandId ?? "", folderId),
    queryFn: () => influencerFolderApi.listItems(brandId!, folderId ?? undefined),
    enabled: Boolean(brandId),
  });
}

export function useCreateFolderMutation(brandId: string | null | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => influencerFolderApi.create(brandId!, { name }),
    onSuccess: () => {
      if (brandId) qc.invalidateQueries({ queryKey: folderKeys.list(brandId) });
    },
  });
}

export function useRenameFolderMutation(brandId: string | null | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { folderId: string; name: string }) =>
      influencerFolderApi.rename(vars.folderId, { name: vars.name }),
    onSuccess: () => {
      if (brandId) qc.invalidateQueries({ queryKey: folderKeys.list(brandId) });
    },
  });
}

export function useDeleteFolderMutation(brandId: string | null | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (folderId: string) => influencerFolderApi.remove(folderId),
    onSuccess: () => {
      if (!brandId) return;
      qc.invalidateQueries({ queryKey: folderKeys.list(brandId) });
      qc.invalidateQueries({ queryKey: [...folderKeys.all, "items", brandId] });
    },
  });
}

export function useAddFolderItemMutation(brandId: string | null | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { folderId: string; influencerProfileId: string; note?: string }) =>
      influencerFolderApi.addItem(vars.folderId, {
        influencerProfileId: vars.influencerProfileId,
        note: vars.note,
      }),
    onSuccess: () => {
      if (!brandId) return;
      qc.invalidateQueries({ queryKey: folderKeys.list(brandId) });
      qc.invalidateQueries({ queryKey: [...folderKeys.all, "items", brandId] });
    },
  });
}

export function useRemoveFolderItemMutation(brandId: string | null | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { folderId: string; influencerProfileId: string }) =>
      influencerFolderApi.removeItem(vars.folderId, vars.influencerProfileId),
    onSuccess: () => {
      if (!brandId) return;
      qc.invalidateQueries({ queryKey: folderKeys.list(brandId) });
      qc.invalidateQueries({ queryKey: [...folderKeys.all, "items", brandId] });
    },
  });
}

export function useSetFolderItemsMutation(brandId: string | null | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { folderId: string; influencerProfileIds: string[] }) =>
      influencerFolderApi.setItems(vars.folderId, {
        influencerProfileIds: vars.influencerProfileIds,
      }),
    onSuccess: () => {
      if (!brandId) return;
      qc.invalidateQueries({ queryKey: folderKeys.list(brandId) });
      qc.invalidateQueries({ queryKey: [...folderKeys.all, "items", brandId] });
    },
  });
}
