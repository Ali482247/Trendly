import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { agencyApi, type UpdateAgencyRequest } from "./endpoints";

export const agencyKeys = {
  profile: () => ["agency", "profile"] as const,
  members: () => ["agency", "members"] as const,
  stats: () => ["agency", "stats"] as const,
};

export function useAgencyQuery() {
  return useQuery({
    queryKey: agencyKeys.profile(),
    queryFn: agencyApi.get,
    staleTime: 30_000,
  });
}

export function useAgencyMembersQuery() {
  return useQuery({
    queryKey: agencyKeys.members(),
    queryFn: agencyApi.listMembers,
    staleTime: 30_000,
  });
}

export function useAgencyStats() {
  return useQuery({
    queryKey: agencyKeys.stats(),
    queryFn: agencyApi.stats,
    staleTime: 30_000,
  });
}

export function useUpdateAgencyMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (req: UpdateAgencyRequest) => agencyApi.update(req),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: agencyKeys.profile() });
    },
  });
}
