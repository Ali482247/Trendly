import { useEffect, useState } from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import { Toaster } from "@/shared/ui/Sonner";
import { AppLayout } from "@/shared/layouts/AppLayout";
import { TooltipProvider } from "@/shared/ui/Tooltip";
import { ROUTES } from "@/shared/constants";
import { AuthGuard } from "@/shared/components/AuthGuard";
import { GuestGuard } from "@/shared/components/GuestGuard";
import { ErrorBoundary } from "@/shared/components/ErrorBoundary";
import { useTranslation } from "react-i18next";
import { normalizeUiLocale } from "@/shared/utils/locale";
import { LoadingScreen } from "@/shared/components/LoadingScreen";
import {
  SignInPage,
  RegistrationPage,
  ForgotPasswordPage,
  TooManyRequestsPage,
} from "@/features/auth";
import { DashboardPage } from "@/features/dashboard";
import {
  MyCampaignsPage,
  CampaignDetailPage,
  DiscoverCampaignsPage,
  DiscoverCampaignDetailPage,
  MyApplicationsPage,
  ActiveApplicationsPage,
  ActiveCampaignsListPage,
  AgencyContentPage,
} from "@/features/campaign";
import { SearchInfluencersPage } from "@/features/influencer/pages/SearchInfluencersPage";
import { MyInfluencersPage } from "@/features/influencer/pages/MyInfluencersPage";
import { MyInfluencerDetailPage } from "@/features/influencer/pages/MyInfluencerDetailPage";
import { CompareInfluencersPage } from "@/features/influencer/pages/CompareInfluencersPage";
import { InfluencerDetailPage } from "@/features/influencer/pages/InfluencerDetailPage";
import {
  FinancesPage,
  EditRequisitesPage,
  RequestWithdrawalPage,
  TopUpPage,
} from "@/features/finances";
import { ChatPage } from "@/features/chat";
import { DisputesPage, CreateDisputePage, DisputeDetailPage } from "@/features/disputes";
import { ProfilePage } from "@/features/profile";
import { PrivacyPolicyPage } from "@/features/legal";
import { BrandsPage } from "@/features/brands/pages/BrandsPage";
import { AnalyticsPage } from "@/features/analytics/pages/AnalyticsPage";
import { TeamAccessPage } from "@/features/team/pages/TeamAccessPage";
import { AgencySettingsPage } from "@/features/agency/pages/AgencySettingsPage";
import { AgencySetupPage } from "@/features/agency/pages/AgencySetupPage";
import { OptionalAuthLayout } from "@/shared/components/OptionalAuthLayout";
import { CompareTrayProvider } from "@/features/influencer/state/compare-tray";
import { NotificationBell } from "@/features/notifications/components/NotificationBell";

export default function App() {
  const { i18n } = useTranslation();
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const locale = normalizeUiLocale(i18n.resolvedLanguage ?? i18n.language);
    document.documentElement.lang = locale;
    document.documentElement.dir = "ltr";

    const timer = setTimeout(() => {
      setIsInitializing(false);
    }, 1200);

    return () => clearTimeout(timer);
  }, [i18n.language, i18n.resolvedLanguage]);

  if (isInitializing) {
    return <LoadingScreen />;
  }

  return (
    <ErrorBoundary>
      <TooltipProvider delayDuration={0}>
        <CompareTrayProvider>
          <Toaster />
          <Routes>
            <Route path="/" element={<Navigate to={ROUTES.SignIn} replace />} />

            <Route
              path={ROUTES.SignIn}
              element={
                <GuestGuard>
                  <SignInPage />
                </GuestGuard>
              }
            />
            <Route
              path={ROUTES.Registration}
              element={
                <GuestGuard>
                  <RegistrationPage />
                </GuestGuard>
              }
            />

            <Route
              path={ROUTES.ForgotPassword}
              element={
                <GuestGuard>
                  <ForgotPasswordPage />
                </GuestGuard>
              }
            />

            <Route path={ROUTES.TooManyRequests} element={<TooManyRequestsPage />} />

            <Route path={ROUTES.PrivacyPolicy} element={<PrivacyPolicyPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />

            <Route element={<OptionalAuthLayout />}>
              <Route path={ROUTES.DiscoverCampaigns} element={<DiscoverCampaignsPage />} />
              <Route path={ROUTES.SearchInfluencers} element={<SearchInfluencersPage />} />
              <Route path={ROUTES.InfluencerDetail} element={<InfluencerDetailPage />} />
            </Route>

            <Route
              element={
                <AuthGuard>
                  <AppLayout notifications={<NotificationBell />} />
                </AuthGuard>
              }
            >
              <Route path={ROUTES.DiscoverCampaignDetail} element={<DiscoverCampaignDetailPage />} />
            </Route>

            <Route
              element={
                <AuthGuard>
                  <AppLayout notifications={<NotificationBell />} />
                </AuthGuard>
              }
            >
              <Route path={ROUTES.Dashboard} element={<DashboardPage />} />
              <Route path={ROUTES.MyInfluencers} element={<MyInfluencersPage />} />
              <Route path={ROUTES.MyInfluencerDetail} element={<MyInfluencerDetailPage />} />
              <Route path={ROUTES.CompareInfluencers} element={<CompareInfluencersPage />} />
              <Route path={ROUTES.MyCampaigns} element={<MyCampaignsPage />} />
              <Route path={ROUTES.MyApplications} element={<MyApplicationsPage />} />
              <Route path={ROUTES.ActiveApplications} element={<ActiveApplicationsPage />} />
              <Route path={ROUTES.ActiveCampaignsList} element={<ActiveCampaignsListPage />} />
              <Route path={ROUTES.ContentPage} element={<AgencyContentPage />} />
              <Route path={ROUTES.CampaignDetail} element={<CampaignDetailPage />} />
              <Route path={ROUTES.Finances} element={<FinancesPage />} />
              <Route path={ROUTES.FinancesEditRequisites} element={<EditRequisitesPage />} />
              <Route path={ROUTES.FinancesRequestWithdrawal} element={<RequestWithdrawalPage />} />
              <Route path={ROUTES.FinancesTopUp} element={<TopUpPage />} />
              <Route path={ROUTES.Chat} element={<ChatPage />} />
              <Route path={ROUTES.Disputes} element={<DisputesPage />} />
              <Route path={ROUTES.CreateDispute} element={<CreateDisputePage />} />
              <Route path={ROUTES.DisputeDetail} element={<DisputeDetailPage />} />
              <Route path={ROUTES.Profile} element={<ProfilePage />} />
              <Route path={ROUTES.Brands} element={<BrandsPage />} />
              <Route path={ROUTES.Analytics} element={<AnalyticsPage />} />
              <Route path={ROUTES.TeamAccess} element={<TeamAccessPage />} />
              <Route path={ROUTES.AgencySettings} element={<AgencySettingsPage />} />
              <Route path={ROUTES.AgencySetup} element={<AgencySetupPage />} />
            </Route>

            <Route path={"*"} element={<Navigate to={ROUTES.SignIn} replace />} />
          </Routes>
        </CompareTrayProvider>
      </TooltipProvider>
    </ErrorBoundary>
  );
}
