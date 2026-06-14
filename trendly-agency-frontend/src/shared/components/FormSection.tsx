import { cn } from "@/shared/utils/cn";

interface FormSectionProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function FormSection({ title, children, className }: FormSectionProps) {
  return (
    <section
      className={cn(
        "border-border flex flex-col gap-5 rounded-xl border bg-white p-6 shadow-sm",
        className
      )}
    >
      {title && <h2 className="text-foreground text-lg font-semibold">{title}</h2>}
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  );
}
