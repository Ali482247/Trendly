import { useTranslation } from "react-i18next";
import { Plus, Building2, Search } from "lucide-react";
import { PageLayout } from "@/shared/components/PageLayout";
import { Button } from "@/shared/ui/Button";
import { Input } from "@/shared/ui/Input";

export function BrandsPage() {
  const { t } = useTranslation();

  return (
    <PageLayout
      title={t("brands.title", "Бренды")}
      subtitle={t("brands.subtitle", "Управляйте брендами вашего агентства")}
    >
      <div className="flex flex-col gap-6">
        {/* Toolbar */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative">
            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input
              placeholder={t("brands.search", "Поиск брендов...")}
              className="h-9 w-[260px] pl-9 text-sm"
            />
          </div>
          <Button size="sm" className="gap-2">
            <Plus className="size-4" />
            {t("brands.addBrand", "Добавить бренд")}
          </Button>
        </div>

        {/* Empty state */}
        <div className="border-border flex min-h-[400px] flex-col items-center justify-center rounded-xl border border-dashed bg-white">
          <div className="bg-muted/50 mb-4 flex size-14 items-center justify-center rounded-full">
            <Building2 className="text-muted-foreground size-7" />
          </div>
          <p className="text-foreground font-medium">{t("brands.empty", "Нет брендов")}</p>
          <p className="text-muted-foreground mt-1 max-w-xs text-center text-sm">
            {t("brands.emptyDesc", "Добавьте первый бренд чтобы начать управлять кампаниями")}
          </p>
          <Button size="sm" className="mt-4 gap-2">
            <Plus className="size-4" />
            {t("brands.addBrand", "Добавить бренд")}
          </Button>
        </div>
      </div>
    </PageLayout>
  );
}
