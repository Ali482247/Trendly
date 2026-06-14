import { Link, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/ui/Button";
import { LanguageSelector } from "@/shared/components/LanguageSelector";
import { ROUTES } from "@/shared/constants";

export function PublicLayout() {
  const { t } = useTranslation();

  return (
    <div className="bg-background flex min-h-screen flex-col">
      <header className="border-border flex items-center justify-between border-b px-6 py-3">
        <Link to={ROUTES.Home} className="flex items-center">
          <img src="/logo-wordmark.svg" alt="Trendly" className="h-8 w-auto" />
        </Link>
        <div className="flex items-center gap-3">
          <LanguageSelector />
          <Button asChild variant="default" size="sm">
            <Link to={ROUTES.SignIn}>{t("auth.signIn")}</Link>
          </Button>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
