import type { AuthTabId } from "@/features/auth/types";

export const AUTH_TABS: { id: AuthTabId; labelKey: string; fallback: string; to: string }[] = [
  { id: "signin", labelKey: "auth.tabs.signIn", fallback: "Sign In", to: "/signin" },
  {
    id: "registration",
    labelKey: "auth.tabs.registration",
    fallback: "Registration",
    to: "/registration",
  },
];
