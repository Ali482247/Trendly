import { AlertCircle } from "lucide-react";

import { cn } from "@/shared/utils";

type FormErrorAlertProps = {
  message?: string | null;
  className?: string;
};

export function FormErrorAlert({ message, className }: FormErrorAlertProps) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className={cn(
        "border-destructive/30 bg-destructive/10 text-destructive flex items-start gap-2 rounded-md border px-3 py-2 text-sm",
        className
      )}
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>{message}</div>
    </div>
  );
}
