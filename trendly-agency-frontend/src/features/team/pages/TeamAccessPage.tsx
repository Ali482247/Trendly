import { useTranslation } from "react-i18next";
import { UserPlus, UserCog, Shield, Eye } from "lucide-react";
import { PageLayout } from "@/shared/components/PageLayout";
import { Button } from "@/shared/ui/Button";

const ROLES = [
  { key: "admin", icon: Shield, color: "text-red-500 bg-red-50" },
  { key: "manager", icon: UserCog, color: "text-blue-500 bg-blue-50" },
  { key: "viewer", icon: Eye, color: "text-gray-500 bg-gray-50" },
];

export function TeamAccessPage() {
  const { t } = useTranslation();

  return (
    <PageLayout
      title={t("team.title", "Команда & Доступы")}
      subtitle={t("team.subtitle", "Управляйте участниками команды и их правами")}
    >
      <div className="flex flex-col gap-6">
        {/* Toolbar */}
        <div className="flex items-center justify-between">
          <div className="flex gap-3">
            {ROLES.map((role) => {
              const Icon = role.icon;
              return (
                <div key={role.key} className="border-border flex items-center gap-2 rounded-lg border bg-white px-3 py-2 text-sm shadow-sm">
                  <span className={`flex size-6 items-center justify-center rounded-md ${role.color}`}>
                    <Icon className="size-3.5" />
                  </span>
                  <span className="text-foreground font-medium">
                    {t(`team.roles.${role.key}`, role.key)}
                  </span>
                  <span className="text-muted-foreground">0</span>
                </div>
              );
            })}
          </div>
          <Button size="sm" className="gap-2">
            <UserPlus className="size-4" />
            {t("team.invite", "Пригласить")}
          </Button>
        </div>

        {/* Empty state */}
        <div className="border-border flex min-h-[400px] flex-col items-center justify-center rounded-xl border border-dashed bg-white">
          <div className="bg-muted/50 mb-4 flex size-14 items-center justify-center rounded-full">
            <UserCog className="text-muted-foreground size-7" />
          </div>
          <p className="text-foreground font-medium">
            {t("team.empty", "Нет участников команды")}
          </p>
          <p className="text-muted-foreground mt-1 max-w-xs text-center text-sm">
            {t("team.emptyDesc", "Пригласите коллег чтобы совместно управлять кампаниями")}
          </p>
          <Button size="sm" className="mt-4 gap-2">
            <UserPlus className="size-4" />
            {t("team.invite", "Пригласить")}
          </Button>
        </div>
      </div>
    </PageLayout>
  );
}
