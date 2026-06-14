import { ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";

interface SortIconProps {
  dir: "asc" | "desc" | null;
}

export function SortIcon({ dir }: SortIconProps) {
  if (dir === "asc") return <ChevronUp className="size-3.5" />;
  if (dir === "desc") return <ChevronDown className="size-3.5" />;
  return <ChevronsUpDown className="text-muted-foreground/50 size-3.5" />;
}
