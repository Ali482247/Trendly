import * as React from "react";

import { cn } from "@/shared/utils/index";

type InputProps = React.ComponentProps<"input"> & {
  uiSize?: "md" | "lg";
};

function Input({ className, type, uiSize = "lg", ...props }: InputProps) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "text-foreground flex w-full min-w-0 bg-white transition-[color,box-shadow]",
        "border-input placeholder:text-muted-foreground border",
        "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] focus-visible:outline-none",
        "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "file:border-0 file:bg-transparent file:text-sm file:font-medium",
        uiSize === "md" && "h-9 rounded-lg px-3 py-1 text-sm shadow-xs",
        uiSize === "lg" && "h-11 rounded-lg px-3.5 py-2.5 text-sm shadow-sm",
        className
      )}
      {...props}
    />
  );
}

export { Input };
