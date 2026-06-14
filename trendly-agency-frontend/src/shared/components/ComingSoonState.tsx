import { Sparkles } from "lucide-react";
import { cn } from "@/shared/utils";

interface ComingSoonStateProps {
  title: string;
  description: string;
  /** Override the full-height container. Defaults to a generous min-height. */
  className?: string;
}

/**
 * Standardised "this section isn't ready yet" placeholder. Sits in a tall,
 * centered container so it never looks like a small tooltip floating over a
 * single row. Used for tabs whose backend isn't wired up (Access, Referrals,
 * Attribution).
 */
export function ComingSoonState({ title, description, className }: ComingSoonStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-[calc(100vh-220px)] items-center justify-center px-6 py-10",
        className
      )}
    >
      <div className="border-border flex max-w-md flex-col items-center gap-3 rounded-xl border bg-white p-8 text-center shadow-sm">
        <div className="bg-primary/10 text-primary flex size-12 items-center justify-center rounded-full">
          <Sparkles className="size-5" />
        </div>
        <h3 className="text-foreground text-lg font-semibold">{title}</h3>
        <p className="text-muted-foreground text-sm">{description}</p>
      </div>
    </div>
  );
}
