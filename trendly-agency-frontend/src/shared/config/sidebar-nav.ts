import type * as React from "react";
import {
  LayoutDashboard,
  Building2,
  Users,
  ShoppingBag,
  FolderOpen,
  BarChart3,
  Wallet,
  Scale,
  UserCog,
  Settings2,
  MessageCircle,
} from "lucide-react";
import { ROUTES } from "@/shared/constants";

export interface SidebarNavItem {
  titleKey: string;
  fallbackTitle: string;
  href?: string;
  children?: SidebarNavItem[];
  icon?: React.ComponentType<{ className?: string }>;
  defaultOpen?: boolean;
  disabled?: boolean;
}

export function isMyCampaignsPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/$/, "") || "/";
  return (
    normalized === ROUTES.MyCampaigns ||
    normalized.startsWith("/my-campaigns") ||
    normalized.startsWith("/campaigns")
  );
}

export const sidebarNavItems: SidebarNavItem[] = [
  {
    titleKey: "sidebar.dashboard",
    fallbackTitle: "Обзор",
    href: ROUTES.Dashboard,
    icon: LayoutDashboard,
  },
  {
    titleKey: "sidebar.brands",
    fallbackTitle: "Бренды",
    href: ROUTES.Brands,
    icon: Building2,
  },
  {
    titleKey: "sidebar.influencers",
    fallbackTitle: "Инфлюенсеры",
    href: "#",
    icon: Users,
    defaultOpen: false,
    children: [
      {
        titleKey: "sidebar.searchInfluencers",
        fallbackTitle: "Поиск инфлюенсеров",
        href: ROUTES.SearchInfluencers,
      },
      {
        titleKey: "sidebar.myInfluencers",
        fallbackTitle: "Мои инфлюенсеры",
        href: ROUTES.MyInfluencers,
      },
    ],
  },
  {
    titleKey: "sidebar.discoverCampaigns",
    fallbackTitle: "Маркетплейс кампаний",
    href: ROUTES.DiscoverCampaigns,
    icon: ShoppingBag,
  },
  {
    titleKey: "sidebar.myCampaignsGroup",
    fallbackTitle: "Мои кампании",
    href: "#",
    icon: FolderOpen,
    defaultOpen: false,
    children: [
      {
        titleKey: "sidebar.myCampaigns",
        fallbackTitle: "Все кампании",
        href: ROUTES.MyCampaigns,
      },
      {
        titleKey: "sidebar.myApplications",
        fallbackTitle: "Мои заявки",
        href: ROUTES.MyApplications,
      },
      {
        titleKey: "sidebar.activeApplications",
        fallbackTitle: "Активные заявки",
        href: ROUTES.ActiveApplications,
      },
      {
        titleKey: "sidebar.activeCampaigns",
        fallbackTitle: "Активные компании",
        href: ROUTES.ActiveCampaignsList,
      },
      {
        titleKey: "sidebar.contentPage",
        fallbackTitle: "Контент",
        href: ROUTES.ContentPage,
      },
    ],
  },
  {
    titleKey: "sidebar.analytics",
    fallbackTitle: "Аналитика",
    href: ROUTES.Analytics,
    icon: BarChart3,
  },
  {
    titleKey: "sidebar.finances",
    fallbackTitle: "Финансы",
    href: ROUTES.Finances,
    icon: Wallet,
  },
  {
    titleKey: "sidebar.disputes",
    fallbackTitle: "Споры & Жалобы",
    href: ROUTES.Disputes,
    icon: Scale,
  },
  {
    titleKey: "sidebar.teamAccess",
    fallbackTitle: "Команда & Доступы",
    href: ROUTES.TeamAccess,
    icon: UserCog,
  },
  {
    titleKey: "sidebar.agencySettings",
    fallbackTitle: "Настройки агентства",
    href: ROUTES.AgencySettings,
    icon: Settings2,
  },
  {
    titleKey: "sidebar.chat",
    fallbackTitle: "Чаты",
    href: ROUTES.Chat,
    icon: MessageCircle,
  },
];
