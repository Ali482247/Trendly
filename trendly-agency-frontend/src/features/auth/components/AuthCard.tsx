import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardFooter, CardHeader } from "@/shared/ui/Card";
import type { AuthCardProps, AuthTab } from "@/features/auth/types";
import { AUTH_TABS } from "@/features/auth/constants";
import { cn } from "@/shared/utils";

function renderAuthTab(
  tab: AuthTab,
  isActive: boolean,
  t: (key: string, fallback: string) => string
) {
  const baseClasses = "pb-3 text-[14px] font-medium border-b-2 -mb-px transition-colors";
  const label = t(tab.labelKey, tab.fallback);

  if (isActive) {
    return (
      <span key={tab.id} className={cn(baseClasses, "border-primary text-primary")}>
        {label}
      </span>
    );
  }

  return (
    <Link
      key={tab.id}
      to={tab.to}
      className={cn(baseClasses, "hover:text-foreground text-muted-foreground border-transparent")}
    >
      {label}
    </Link>
  );
}

export function AuthCard({ activeTab, children, footer }: AuthCardProps) {
  const { t } = useTranslation();
  return (
    <Card className="bg-card w-full max-w-[400px] gap-8 rounded-2xl border-0 px-0 py-8 shadow-xl">
      <CardHeader className="flex flex-col gap-8 p-0">
        <div className="flex items-center px-8">
          <img src="/logo-wordmark.svg" alt="Trendly" className="h-9 w-auto" />
        </div>
        <div className="border-border w-full border-b px-8">
          <nav className="flex" aria-label="Auth tabs">
            <div className="flex gap-8">
              {AUTH_TABS.map((tab) => renderAuthTab(tab, tab.id === activeTab, t))}
            </div>
          </nav>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-8 px-8">{children}</CardContent>
      {footer && <CardFooter className="flex justify-center px-8">{footer}</CardFooter>}
    </Card>
  );
}
