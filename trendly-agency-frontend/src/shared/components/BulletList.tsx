import { cn } from "@/shared/utils/cn";

interface BulletListProps {
  items: React.ReactNode[];
  size?: "sm" | "xs";
  className?: string;
}

export function BulletList({ items, size = "sm", className }: BulletListProps) {
  const textClass = size === "xs" ? "text-xs" : "text-sm";
  const dotSize = size === "xs" ? "size-1.5" : "size-1";

  return (
    <ul className={cn("flex flex-col gap-2", className)}>
      {items.map((item, i) => (
        <li key={i} className={cn("text-muted-foreground flex items-start gap-2", textClass)}>
          <span className={cn("flex h-5 shrink-0 items-center", size === "xs" && "h-4")}>
            <span className={cn("bg-muted-foreground/50 shrink-0 rounded-full", dotSize)} />
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}
