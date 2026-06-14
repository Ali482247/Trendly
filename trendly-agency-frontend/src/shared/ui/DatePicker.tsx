import * as React from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import type { Matcher } from "react-day-picker";
import { useTranslation } from "react-i18next";
import { cn } from "@/shared/utils/index";
import { Button } from "@/shared/ui/Button";
import { Calendar } from "@/shared/ui/Calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/Popover";

/**
 * Controlled date picker built on shadcn Calendar + Popover.
 * `value`/`onChange` use YYYY-MM-DD strings (same format as <input type="date">).
 */
export interface DatePickerProps {
  /** "" or "YYYY-MM-DD" */
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  fromDate?: Date;
  toDate?: Date;
  disabled?: boolean;
  hasError?: boolean;
  className?: string;
}

export function DatePicker({
  value,
  onChange,
  placeholder,
  fromDate,
  toDate,
  disabled,
  hasError,
  className,
}: DatePickerProps) {
  const { t } = useTranslation();
  const resolvedPlaceholder = placeholder ?? t("common.pickDate");
  const [open, setOpen] = React.useState(false);

  // Parse the YYYY-MM-DD string at local midnight to avoid a timezone shift.
  const selected = value ? new Date(`${value}T00:00:00`) : undefined;

  function handleSelect(date: Date | undefined) {
    if (date) {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      onChange(`${y}-${m}-${d}`);
    } else {
      onChange("");
    }
    setOpen(false);
  }

  const disabledMatchers: Matcher[] = [];
  if (fromDate) disabledMatchers.push({ before: fromDate });
  if (toDate) disabledMatchers.push({ after: toDate });

  return (
    <Popover open={open} onOpenChange={disabled ? undefined : setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          aria-invalid={hasError || undefined}
          className={cn(
            "h-10 w-full justify-start text-left font-normal",
            !selected && "text-muted-foreground",
            hasError && "border-destructive ring-destructive/40 ring-1",
            className
          )}
        >
          <CalendarIcon className="size-4 shrink-0 opacity-60" />
          {selected ? (
            format(selected, "MM/dd/yyyy")
          ) : (
            <span className="opacity-60">{resolvedPlaceholder}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selected}
          onSelect={handleSelect}
          disabled={disabledMatchers.length > 0 ? disabledMatchers : undefined}
          defaultMonth={selected ?? fromDate}
          captionLayout="dropdown"
          autoFocus
        />
      </PopoverContent>
    </Popover>
  );
}
