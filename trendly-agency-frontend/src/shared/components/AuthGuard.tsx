import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { tokenStore } from "@/shared/api/token-store";
import { ROUTES } from "@/shared/constants";

export function AuthGuard({ children }: { children: ReactNode }) {
  const location = useLocation();

  if (!tokenStore.hasTokens()) {
    return <Navigate to={ROUTES.SignIn} state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
