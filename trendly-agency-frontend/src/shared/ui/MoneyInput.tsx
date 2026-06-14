import * as React from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/shared/utils";

export interface MoneyInputProps extends Omit<
  React.ComponentProps<"input">,
  "value" | "onChange" | "type" | "inputMode"
> {
  value: string;
  onChange: (digitsOnly: string) => void;
  currency?: string;
  error?: boolean;
}

export function MoneyInput({
  value,
  onChange,
  currency = "UZS",
  error,
  className,
  placeholder = "0",
  ...rest
}: MoneyInputProps) {
  const digits = (value ?? "").replace(/\D+/g, "");
  const formatted = digits ? Number(digits).toLocaleString("ru-RU") : "";

  return (
    <div
      className={cn(
        "border-input ring-ring/10 focus-within:border-ring focus-within:ring-ring/50 flex h-11 w-full items-center rounded-lg border bg-white shadow-sm transition-[color,box-shadow] focus-within:ring-[3px]",
        error && "border-destructive",
        className
      )}
    >
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        placeholder={placeholder}
        value={formatted}
        onChange={(e) => onChange(e.target.value.replace(/\D+/g, ""))}
        aria-invalid={error || undefined}
        className="placeholder:text-muted-foreground h-full flex-1 bg-transparent px-3.5 text-sm outline-none"
        {...rest}
      />
      <span className="text-muted-foreground border-input border-l px-3 text-sm font-medium select-none">
        {currency}
      </span>
      {error && (
        <span className="text-destructive pr-3" aria-hidden>
          <AlertCircle className="size-4" />
        </span>
      )}
    </div>
  );
}
