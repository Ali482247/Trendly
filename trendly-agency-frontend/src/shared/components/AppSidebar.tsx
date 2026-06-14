import { useEffect, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Check, ChevronsUpDown, LogOut, Building2 } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
} from "@/shared/ui/Sidebar";
import { sidebarNavItems, isMyCampaignsPath } from "@/shared/config/sidebar-nav";
import { SidebarNav } from "@/shared/components/SidebarNav";
import { ROUTES } from "@/shared/constants";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/ui/Avatar";
import { useTranslation } from "react-i18next";
import { useCurrentUserQuery } from "@/shared/hooks/useCurrentUser";
import { useSignOutMutation } from "@/shared/hooks/useSignOut";
import { normalizeCurrentUser, getUserInitials } from "@/shared/utils/current-user";
import { ApiError } from "@/shared/types/api";
import { useApiErrorMessage } from "@/shared/api/error-messages";
import { tokenStore } from "@/shared/api/token-store";
import { Skeleton } from "@/shared/ui/Skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/ui/DropdownMenu";
import { UI_LANGUAGE_OPTIONS, normalizeUiLocale } from "@/shared/utils/locale";
import { toast } from "sonner";

interface AppSidebarProps {
  notifications?: ReactNode;
}

export function AppSidebar({ notifications }: AppSidebarProps) {
  const navigate = useNavigate();
  const { i18n, t } = useTranslation();
  const resolveError = useApiErrorMessage();
  const location = useLocation();
  const pathname = location.pathname;
  const currentUserQuery = useCurrentUserQuery();
  const signOutMutation = useSignOutMutation();
  const locale = normalizeUiLocale(i18n.resolvedLanguage ?? i18n.language);

  const normalizedUser = normalizeCurrentUser(
    currentUserQuery.data,
    t("sidebar.profileFallbackName")
  );

  useEffect(() => {
    if (
      currentUserQuery.error instanceof ApiError &&
      currentUserQuery.error.isUnauthorized &&
      !tokenStore.hasTokens()
    ) {
      navigate(ROUTES.SignIn, { replace: true });
    }
  }, [currentUserQuery.error, navigate]);

  async function handleLogout() {
    try {
      await signOutMutation.mutateAsync();
    } catch (error) {
      toast.error(resolveError(error));
    } finally {
      navigate(ROUTES.SignIn, { replace: true });
    }
  }

  const agencyName = t("sidebar.agencyName", "Trendly Agency");
  const agencyPlan = t("sidebar.agencyPlan", "Enterprise");

  return (
    <Sidebar collapsible="none" className="border-sidebar-border bg-sidebar w-[280px] border-r">
      <SidebarHeader className="p-2">
        {/* Company Switcher */}
        <div className="flex items-center justify-between gap-2 rounded-md px-2 py-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <div className="bg-primary/10 flex size-7 shrink-0 items-center justify-center rounded-md">
              <Building2 className="text-primary size-4" />
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="text-sidebar-foreground truncate text-sm font-semibold">
                {agencyName}
              </span>
              <span className="text-sidebar-foreground/50 truncate text-[11px]">{agencyPlan}</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {notifications}
            <ChevronsUpDown className="text-sidebar-foreground/40 size-4 shrink-0" />
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="gap-0 overflow-x-hidden px-0">
        <SidebarGroup className="p-2">
          <SidebarGroupContent>
            <SidebarNav
              items={sidebarNavItems}
              pathname={pathname}
              isActivePath={(item) => {
                if (item.href === ROUTES.MyCampaigns) {
                  return isMyCampaignsPath(pathname) && item.href === pathname;
                }
                if (item.href === ROUTES.AgencySettings) {
                  return pathname === ROUTES.AgencySettings || pathname === ROUTES.AgencySetup;
                }
                return item.href === pathname;
              }}
              isLinkHref={(href) =>
                href === ROUTES.Dashboard ||
                href === ROUTES.Brands ||
                href === ROUTES.MyCampaigns ||
                href === ROUTES.MyApplications ||
                href === ROUTES.ActiveApplications ||
                href === ROUTES.ActiveCampaignsList ||
                href === ROUTES.ContentPage ||
                href === ROUTES.DiscoverCampaigns ||
                href === ROUTES.Analytics ||
                href === ROUTES.Finances ||
                href === ROUTES.Chat ||
                href === ROUTES.Disputes ||
                href === ROUTES.SearchInfluencers ||
                href === ROUTES.MyInfluencers ||
                href === ROUTES.TeamAccess ||
                href === ROUTES.AgencySettings
              }
            />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-sidebar-border border-t p-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="hover:bg-sidebar-accent focus-visible:ring-sidebar-ring flex w-full cursor-pointer items-center gap-2 rounded-md p-2 text-left transition outline-none focus-visible:ring-2"
              aria-label={t("sidebar.account")}
            >
              <Avatar className="size-8 rounded-lg">
                <AvatarImage
                  src={normalizedUser.avatarUrl ?? undefined}
                  alt={normalizedUser.displayName}
                />
                <AvatarFallback className="bg-sidebar-accent text-sidebar-foreground rounded-lg">
                  {getUserInitials(normalizedUser.displayName)}
                </AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-1 flex-col">
                {currentUserQuery.isPending ? (
                  <div className="flex flex-col gap-1">
                    <Skeleton className="bg-sidebar-accent h-4 w-24" />
                    <Skeleton className="bg-sidebar-accent/50 h-3 w-32" />
                  </div>
                ) : (
                  <div className="flex flex-col">
                    <span className="text-sidebar-foreground truncate text-sm font-semibold">
                      {normalizedUser.displayName}
                    </span>
                    {normalizedUser.secondaryText ? (
                      <span className="text-sidebar-foreground/50 truncate text-[12px]">
                        {normalizedUser.secondaryText}
                      </span>
                    ) : null}
                  </div>
                )}
              </div>
              <ChevronsUpDown className="text-sidebar-foreground/50 size-4 shrink-0" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            side="top"
            className="border-border w-[260px] rounded-xl border bg-white p-2 shadow-lg"
          >
            <DropdownMenuLabel className="px-2 py-2">
              <div className="flex min-w-0 flex-col">
                <span className="text-foreground truncate text-sm font-bold">
                  {normalizedUser.displayName}
                </span>
                {normalizedUser.secondaryText ? (
                  <span className="text-muted-foreground truncate text-[12px]">
                    {normalizedUser.secondaryText}
                  </span>
                ) : null}
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />

            <div className="py-1">
              <div
                className="border-border bg-muted/50 grid grid-cols-3 gap-1 rounded-lg border p-1"
                role="group"
                aria-label={t("sidebar.language")}
              >
                {UI_LANGUAGE_OPTIONS.map((option) => {
                  const isActive = locale === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      className={`focus-visible:ring-ring flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[10px] font-bold tracking-wider uppercase transition outline-none focus-visible:ring-2 ${
                        isActive
                          ? "text-foreground bg-white shadow-sm"
                          : "text-muted-foreground hover:text-foreground hover:bg-white/70"
                      }`}
                      aria-pressed={isActive}
                      onClick={() => {
                        if (!isActive) void i18n.changeLanguage(option.value);
                      }}
                    >
                      {isActive ? <Check className="size-3" aria-hidden="true" /> : null}
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-foreground focus:bg-destructive/10 focus:text-destructive rounded-md"
              onClick={() => void handleLogout()}
              disabled={signOutMutation.isPending}
            >
              <LogOut className="size-4" />
              {t("sidebar.logout")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
