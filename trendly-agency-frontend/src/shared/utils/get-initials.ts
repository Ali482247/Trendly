export function getInitials(name: string | null | undefined, fallback = "?"): string {
  if (!name) return fallback;
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  return initials || fallback;
}
