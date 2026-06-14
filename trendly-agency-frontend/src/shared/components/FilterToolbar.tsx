import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Search } from "lucide-react";
import { Input } from "@/shared/ui/Input";
import { Button } from "@/shared/ui/Button";
import { SearchableSelect, type SearchableSelectOption } from "@/shared/ui/SearchableSelect";
import { cn } from "@/shared/utils";

export interface FilterSelectConfig {
  id: string;
  placeholder: string;
  value: string | undefined;
  onChange: (next: string | undefined) => void;
  options: SearchableSelectOption[];
  /** Show an X to clear this filter individually. Default: true. */
  clearable?: boolean;
  /** Override the default width (Tailwind class). */
  widthClassName?: string;
}

interface FilterToolbarProps {
  searchValue: string;
  onSearchChange: (next: string) => void;
  searchPlaceholder?: string;
  filters?: FilterSelectConfig[];
  onReset?: () => void;
  hasActiveFilters?: boolean;
  /** Element rendered on the right (e.g. a primary CTA). */
  trailing?: ReactNode;
  className?: string;
}

/**
 * Standard filter row: search input + searchable dropdowns + optional reset +
 * trailing primary action. Use this on every list page so the filter UX is
 * consistent - same heights, same chevrons, same clear behavior, same reset
 * affordance.
 */
export function FilterToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder,
  filters = [],
  onReset,
  hasActiveFilters,
  trailing,
  className,
}: FilterToolbarProps) {
  const { t } = useTranslation();

  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <div className="relative max-w-[320px] min-w-[220px] flex-1">
        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <Input
          uiSize="md"
          placeholder={searchPlaceholder ?? t("common.search")}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className="h-10 pl-9 shadow-sm"
        />
      </div>

      {filters.map((f) => (
        <SearchableSelect
          key={f.id}
          options={f.options}
          value={f.value}
          onChange={f.onChange}
          placeholder={f.placeholder}
          clearable={f.clearable ?? true}
          className={cn("h-10", f.widthClassName ?? "w-[160px]")}
        />
      ))}

      {onReset && hasActiveFilters ? (
        <Button
          type="button"
          variant="link"
          size="sm"
          onClick={onReset}
          className="text-muted-foreground hover:text-foreground h-10 px-1"
        >
          {t("common.resetFilters", "Reset filters")}
        </Button>
      ) : null}

      {trailing ? (
        <>
          <div className="flex-1" />
          {trailing}
        </>
      ) : null}
    </div>
  );
}
