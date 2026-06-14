import { useState } from "react";

export function useSortState<T extends string>(
  defaultField: T,
  defaultDir: "asc" | "desc" = "asc"
) {
  const [sortField, setSortField] = useState<T>(defaultField);
  const [sortDir, setSortDir] = useState<"asc" | "desc">(defaultDir);

  function toggleSort(field: T) {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  }

  function getSortDir(field: T): "asc" | "desc" | null {
    return sortField === field ? sortDir : null;
  }

  return { sortField, sortDir, toggleSort, getSortDir } as const;
}
