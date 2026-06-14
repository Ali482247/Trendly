import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { tokenStore } from "@/shared/api/token-store";
import { ROUTES } from "@/shared/constants";

export function GuestGuard({ children }: { children: ReactNode }) {
  if (tokenStore.hasTokens()) {
    return <Navigate to={ROUTES.Dashboard} replace />;
  }

  return <>{children}</>;
}
