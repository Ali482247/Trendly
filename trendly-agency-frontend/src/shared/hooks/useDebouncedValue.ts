import { useEffect, useState } from "react";

/**
 * Returns a debounced copy of `value` that only updates after the input has
 * stopped changing for `delayMs` milliseconds. Use for search-as-you-type
 * inputs to avoid firing one request per keystroke.
 */
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);

  return debounced;
}
