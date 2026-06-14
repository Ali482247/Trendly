import * as React from "react";

import { cn } from "@/shared/utils";

type FieldProps = React.ComponentProps<"div"> & {
  orientation?: "vertical" | "horizontal" | "responsive";
};

function Field({ className, orientation = "vertical", ...props }: FieldProps) {
  return (
    <div
      data-slot="field"
      data-orientation={orientation}
      className={cn(
        "group/field flex gap-2",
        orientation === "vertical" && "flex-col",
        orientation === "horizontal" && "items-center",
        orientation === "responsive" &&
          "flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
      {...props}
    />
  );
}

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="field-group" className={cn("flex flex-col gap-4", className)} {...props} />
  );
}

function FieldLabel({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="field-label"
      className={cn("text-label text-sm font-medium", className)}
      {...props}
    />
  );
}

function FieldDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="field-description"
      className={cn("text-muted-foreground text-xs", className)}
      {...props}
    />
  );
}

type FieldErrorProps = React.ComponentProps<"p"> & {
  errors?: string[] | null;
};

function FieldError({ className, errors, children, ...props }: FieldErrorProps) {
  const messages = React.useMemo(() => {
    if (children) return React.Children.toArray(children);
    if (!errors || errors.length === 0) return null;
    return errors;
  }, [children, errors]);

  if (!messages || messages.length === 0) return null;

  return (
    <p data-slot="field-error" className={cn("text-destructive text-xs", className)} {...props}>
      {messages.join(", ")}
    </p>
  );
}

function FieldContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="field-content" className={cn("flex flex-col gap-1.5", className)} {...props} />
  );
}

export { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel };
