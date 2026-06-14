import { Outlet } from "react-router-dom";
import { tokenStore } from "@/shared/api/token-store";
import { AppLayout } from "@/shared/layouts/AppLayout";
import { PublicLayout } from "@/shared/layouts/PublicLayout";

export function OptionalAuthLayout() {
  return tokenStore.hasTokens() ? <AppLayout /> : <PublicLayout />;
}

export function PublicOrAppOutlet() {
  return <Outlet />;
}
