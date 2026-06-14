import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/shared/api/client";
import { tokenStore } from "@/shared/api/token-store";
import type { CurrentUserApiResponse } from "@/shared/types/current-user";

const authKeys = {
  all: ["auth"] as const,
  me: () => [...authKeys.all, "me"] as const,
};

export function useCurrentUserQuery() {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: () => apiClient<CurrentUserApiResponse>("/api/v1/users/me"),
    enabled: tokenStore.hasTokens(),
    retry: false,
  });
}
