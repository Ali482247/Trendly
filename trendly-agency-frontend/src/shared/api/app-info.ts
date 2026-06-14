import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/shared/api/client";

export interface AppInfo {
  version: string;
}

const INFO_KEY = ["app", "info"] as const;

export async function getAppInfo(): Promise<AppInfo> {
  return apiClient<AppInfo>("/info", { method: "GET", skipAuth: true });
}

export function useAppInfo() {
  return useQuery({
    queryKey: INFO_KEY,
    queryFn: getAppInfo,
    staleTime: 5 * 60 * 1000,
  });
}
