import * as React from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { cn } from "@/shared/utils/index";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/Popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/shared/ui/Command";

export interface SearchableSelectOption {
  value: string;
  label: string;
}

interface SearchableSelectProps {
  options: SearchableSelectOption[];
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  className?: string;
  disabled?: boolean;
  hasError?: boolean;
  clearable?: boolean;
  loading?: boolean;
  loadingLabel?: string;
}

export function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = "Select...",
  searchPlaceholder = "Search...",
  emptyMessage = "No results found.",
  className,
  disabled,
  hasError,
  clearable = false,
  loading,
  loadingLabel,
}: SearchableSelectProps) {
  const [open, setOpen] = React.useState(false);
  const { t } = useTranslation();
  const selectedOption = options.find((o) => o.value === value);

  function handleClear(e: React.MouseEvent) {
    e.stopPropagation();
    onChange(undefined);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild disabled={disabled || loading}>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-invalid={hasError || undefined}
          className={cn(
            "border-input ring-ring/10 flex h-11 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3.5 py-2.5 text-sm shadow-sm transition-[color,box-shadow] outline-none focus-visible:ring-4",
            hasError && "border-destructive",
            (disabled || loading) && "cursor-not-allowed opacity-50",
            className
          )}
        >
          <span
            className={cn(
              "truncate text-left",
              selectedOption ? "text-foreground" : "text-muted-foreground"
            )}
          >
            {loading
              ? (loadingLabel ?? t("common.loading"))
              : (selectedOption?.label ?? placeholder)}
          </span>
          <span className="flex shrink-0 items-center gap-1">
            {clearable && selectedOption && !disabled && !loading && (
              <span
                role="button"
                tabIndex={0}
                aria-label={t("common.clear", { defaultValue: "Clear" })}
                onClick={handleClear}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onChange(undefined);
                  }
                }}
                className="text-muted-foreground hover:text-foreground rounded-sm p-0.5"
              >
                <X className="size-4" />
              </span>
            )}
            <ChevronDown className="text-muted-foreground size-4 opacity-70" />
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList className="max-h-72">
            <CommandEmpty>{emptyMessage}</CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
                const isSelected = option.value === value;
                return (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    keywords={[option.label]}
                    onSelect={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        "size-4 shrink-0",
                        isSelected ? "text-primary opacity-100" : "opacity-0"
                      )}
                    />
                    {option.label}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
