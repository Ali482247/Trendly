import { ReactNode } from "react";
import { LanguageSelector } from "@/shared/components/LanguageSelector";
import { FooterLinks } from "@/features/auth/components/FooterLinks";
import { useAppInfo } from "@/shared/api/app-info";
import { useTranslation } from "react-i18next";

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  const { data: appInfo } = useAppInfo();
  const { t } = useTranslation();
  const version = appInfo?.version?.trim() ?? "";

  return (
    <div className="bg-background relative flex min-h-screen flex-col font-sans">
      <header className="absolute top-0 right-0 z-10 p-9">
        <LanguageSelector />
      </header>
      <main className="flex flex-1 items-center justify-center">{children}</main>
      <footer className="absolute right-0 bottom-0 p-9">
        <FooterLinks />
      </footer>
      {version ? (
        <div className="text-muted-foreground absolute bottom-0 left-0 z-10 p-9 text-sm">
          {t("common.version")}: {version}
        </div>
      ) : null}
    </div>
  );
}
