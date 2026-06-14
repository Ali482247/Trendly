import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FolderOpen,
  Users,
  DollarSign,
  FileCheck,
  FileText,
  Database,
  Download,
  Bell,
  UserCog,
} from "lucide-react";
import { Button } from "@/shared/ui/Button";
import { ROUTES } from "@/shared/constants";
import { useAgencyStats } from "@/features/agency/api/queries";

export function DashboardPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [welcomeDismissed, setWelcomeDismissed] = useState(false);
  const { data: agencyStats } = useAgencyStats();

  const stats = [
    {
      label: t("dashboard.stats.totalCampaigns", "Total Campaigns"),
      value: agencyStats?.totalCampaigns ?? 0,
      hint: t("dashboard.stats.totalCampaignsHint", "Create your first campaign"),
      icon: FolderOpen,
    },
    {
      label: t("dashboard.stats.activeInfluencers", "Active Influencers"),
      value: agencyStats?.activeInfluencers ?? 0,
      hint: t("dashboard.stats.activeInfluencersHint", "Invite influencers to collaborate"),
      icon: Users,
    },
    {
      label: t("dashboard.stats.totalSpent", "Total Spent"),
      value: `$${agencyStats?.totalSpent ?? 0}`,
      hint: t("dashboard.stats.totalSpentHint", "No spending yet"),
      icon: DollarSign,
    },
    {
      label: t("dashboard.stats.contentPublished", "Content Published"),
      value: agencyStats?.contentPublished ?? 0,
      hint: t("dashboard.stats.contentPublishedHint", "Content will appear here"),
      icon: FileCheck,
    },
  ];

  const quickStart = [
    {
      step: "1",
      title: t("dashboard.quickStart.step1Title", "Browse Influencers"),
      desc: t(
        "dashboard.quickStart.step1Desc",
        "Search through 10,000+ verified influencers across Instagram, TikTok, YouTube"
      ),
      btnLabel: t("dashboard.quickStart.step1Btn", "Find Influencers"),
      onClick: () => navigate(ROUTES.SearchInfluencers),
    },
    {
      step: "2",
      title: t("dashboard.quickStart.step2Title", "Browse Campaigns"),
      desc: t(
        "dashboard.quickStart.step2Desc",
        "Find active brand campaigns and submit applications for your agency influencers"
      ),
      btnLabel: t("dashboard.quickStart.step2Btn", "Browse Campaigns"),
      onClick: () => navigate(ROUTES.DiscoverCampaigns),
    },
    {
      step: "3",
      title: t("dashboard.quickStart.step3Title", "Track Performance"),
      desc: t(
        "dashboard.quickStart.step3Desc",
        "Monitor reach, engagement and ROI with real-time analytics and reports"
      ),
      btnLabel: t("dashboard.quickStart.step3Btn", "View Analytics"),
      onClick: () => navigate(ROUTES.Analytics),
    },
  ];

  const platformFeatures = [
    {
      title: t("dashboard.features.oneC", "1C Integration"),
      desc: t("dashboard.features.oneCDesc", "Sync payments and finances"),
      icon: Database,
    },
    {
      title: t("dashboard.features.export", "Data Export"),
      desc: t("dashboard.features.exportDesc", "Export reports in CSV/XLSX"),
      icon: Download,
    },
    {
      title: t("dashboard.features.notifications", "Notification Settings"),
      desc: t("dashboard.features.notificationsDesc", "Customize your alerts"),
      icon: Bell,
    },
    {
      title: t("dashboard.features.teamAccess", "Team & Access"),
      desc: t("dashboard.features.teamAccessDesc", "Invite teammates and set roles"),
      icon: UserCog,
    },
  ];

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <div className="flex flex-col gap-6 p-6">
        {/* Page title */}
        <h1 className="text-foreground text-2xl font-semibold">
          {t("dashboard.title", "Обзор")}
        </h1>

        {/* Welcome banner */}
        {!welcomeDismissed && (
          <div className="overflow-hidden rounded-xl bg-gradient-to-br from-[#1ab4c8] to-[#2d2882] px-6 py-5 text-white">
            <div className="flex items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <p className="text-lg font-semibold">
                  {t("dashboard.welcome.title", "Welcome to Trendly! You are all set.")}
                </p>
                <p className="text-sm text-white/75">
                  {t(
                    "dashboard.welcome.subtitle",
                    "Start your first campaign or explore Trendly's features for your agency."
                  )}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-4">
                <button
                  type="button"
                  onClick={() => setWelcomeDismissed(true)}
                  className="text-sm text-white/80 hover:text-white transition-colors"
                >
                  {t("dashboard.welcome.skip", "Skip for now")}
                </button>
                <Button
                  size="sm"
                  className="bg-white text-[#2d2882] hover:bg-white/90 font-semibold shadow-none border-0"
                  onClick={() => navigate(ROUTES.DiscoverCampaigns)}
                >
                  {t("dashboard.welcome.browse", "Browse campaigns")}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="border-border rounded-xl border bg-white p-4 shadow-sm"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-muted-foreground text-sm font-medium">{stat.label}</span>
                  <Icon className="text-muted-foreground/40 size-4" />
                </div>
                <p className="text-foreground text-3xl font-bold">{stat.value}</p>
                <p className="text-muted-foreground mt-1 text-xs">{stat.hint}</p>
              </div>
            );
          })}
        </div>

        {/* Quick Start Guide */}
        <div className="flex flex-col gap-4">
          <div>
            <h2 className="text-foreground text-xl font-semibold">
              {t("dashboard.quickStart.title", "Quick Start Guide")}
            </h2>
            <p className="text-muted-foreground text-sm">
              {t("dashboard.quickStart.subtitle", "3 steps to launch your first campaign")}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {quickStart.map((item) => (
              <div
                key={item.step}
                className="border-border flex flex-col gap-3 rounded-xl border bg-white p-5 shadow-sm"
              >
                <div className="border-border flex size-8 items-center justify-center rounded-lg border text-sm font-semibold text-foreground">
                  {item.step}
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-foreground font-semibold">{item.title}</h3>
                  <p className="text-muted-foreground text-sm">{item.desc}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-auto w-full justify-center bg-[#009CDE1A] text-[#009CDE] hover:bg-[#009CDE]/20 hover:text-[#009CDE]"
                  onClick={item.onClick}
                >
                  {item.btnLabel}
                </Button>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom row: Recent Activity + Platform Features */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Recent Activity */}
          <div className="border-border rounded-xl border bg-white p-5 shadow-sm">
            <h3 className="text-foreground mb-4 font-semibold">
              {t("dashboard.recentActivity.title", "Recent Activity")}
            </h3>
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <FileText className="text-muted-foreground/30 mb-3 size-10" />
              <p className="text-foreground text-sm font-medium">
                {t("dashboard.recentActivity.empty", "No activity yet")}
              </p>
              <p className="text-muted-foreground mt-1 text-xs">
                {t(
                  "dashboard.recentActivity.emptyDesc",
                  "Activity will appear here once you start your first campaign or invite influencers."
                )}
              </p>
            </div>
          </div>

          {/* Platform Features */}
          <div className="border-border rounded-xl border bg-white p-5 shadow-sm">
            <h3 className="text-foreground mb-4 font-semibold">
              {t("dashboard.features.title", "Platform features")}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {platformFeatures.map((f) => (
                <div
                  key={f.title}
                  className="border-border rounded-lg border p-3 transition-colors hover:bg-gray-50 cursor-pointer"
                >
                  <p className="text-foreground text-sm font-medium">{f.title}</p>
                  <p className="text-muted-foreground mt-0.5 text-xs">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
