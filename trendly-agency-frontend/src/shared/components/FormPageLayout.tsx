import { type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useDocumentTitle } from "@/shared/hooks/useDocumentTitle";

interface FormPageLayoutProps {
  title: string;
  backTo: string;
  children: ReactNode;
}

export function FormPageLayout({ title, backTo, children }: FormPageLayoutProps) {
  const { t } = useTranslation();
  useDocumentTitle(title);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-transparent">
      <header className="border-border flex shrink-0 items-center justify-between border-b bg-white px-8 py-4">
        <Link
          to={backTo}
          className="text-foreground inline-flex items-center gap-1.5 text-sm font-medium hover:opacity-80"
        >
          <ArrowLeft className="text-primary size-5" strokeWidth={2.5} />
          {t("common.back")}
        </Link>
      </header>

      <main className="flex-1 [scrollbar-width:none] overflow-y-auto bg-white px-8 py-6 [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
          <h1 className="text-foreground text-center text-[30px] leading-[36px] font-bold tracking-[-0.75px]">
            {title}
          </h1>
          {children}
        </div>
      </main>
    </div>
  );
}
