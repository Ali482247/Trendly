import { useTranslation } from "react-i18next";
import { PageLayout } from "@/shared/components/PageLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/Tabs";
import { MainInfoTab } from "@/features/profile/tabs/MainInfoTab";
import { AccessTab } from "@/features/profile/tabs/AccessTab";
import { ReferralsTab } from "@/features/profile/tabs/ReferralsTab";
import { ConnectedAccountsTab } from "@/features/profile/tabs/ConnectedAccountsTab";
import { useCurrentUserQuery } from "@/shared/hooks/useCurrentUser";

interface TabDef {
  value: string;
  labelKey: string;
}

const BASE_TABS: TabDef[] = [
  { value: "main", labelKey: "profile.tabs.main" },
  { value: "connected", labelKey: "profile.tabs.connected" },
  { value: "access", labelKey: "profile.tabs.access" },
  { value: "referrals", labelKey: "profile.tabs.referrals" },
];

export function ProfilePage() {
  const { t } = useTranslation();
  const currentUserQuery = useCurrentUserQuery();

  // Connected accounts is influencer-only on the backend
  // (`SocialController` requires the Influencer policy on every endpoint).
  // Hiding the tab for non-influencer roles avoids 403s on click.
  const isInfluencer = currentUserQuery.data?.role === "Influencer";
  const tabs = BASE_TABS.filter((tab) => tab.value !== "connected" || isInfluencer);

  return (
    <Tabs defaultValue="main" className="flex h-full flex-col overflow-hidden">
      <PageLayout
        title={t("profile.title")}
        noPadding
        tabs={
          <TabsList variant="header">
            {tabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {t(tab.labelKey)}
              </TabsTrigger>
            ))}
          </TabsList>
        }
      >
        <div className="flex flex-col gap-6 px-8 py-6">
          <TabsContent value="main">
            <MainInfoTab />
          </TabsContent>
          {isInfluencer ? (
            <TabsContent value="connected">
              <ConnectedAccountsTab />
            </TabsContent>
          ) : null}
          <TabsContent value="access">
            <AccessTab />
          </TabsContent>
          <TabsContent value="referrals">
            <ReferralsTab />
          </TabsContent>
        </div>
      </PageLayout>
    </Tabs>
  );
}
