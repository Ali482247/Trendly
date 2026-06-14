import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { InfluencerSource } from "@/features/influencer/types";
import type { Influencer } from "@/features/influencer/types";

/**
 * Compare tray - a persistent "cart" of up to 4 influencers that the user can
 * add/remove from anywhere in the app. Backed by localStorage so selections
 * survive page reloads and navigation. The Compare page reads from the same
 * store (no URL params), which removes the bookkeeping of syncing query-string
 * state on add/remove.
 */

export const MAX_COMPARE_SLOTS = 4;
const STORAGE_KEY = "trendly:compare-tray:v1";

interface CompareSlot {
  /** Stable slug - what we pass to GET /api/v1/influencers/{slug}. */
  slug: string;
  name: string;
  username: string;
  avatarUrl?: string;
  source: InfluencerSource;
}

interface CompareTrayContextValue {
  slots: CompareSlot[];
  add: (influencer: Influencer) => { ok: boolean; reason?: "duplicate" | "full" };
  remove: (slug: string) => void;
  clear: () => void;
  has: (slug: string) => boolean;
  isFull: boolean;
}

const CompareTrayContext = createContext<CompareTrayContextValue | null>(null);

function slotFromInfluencer(inf: Influencer): CompareSlot {
  return {
    slug: inf.slug ?? inf.userId ?? inf.username,
    name: inf.name || inf.username,
    username: inf.username,
    avatarUrl: inf.avatarUrl,
    source: inf.source,
  };
}

function readFromStorage(): CompareSlot[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (x): x is CompareSlot =>
          x &&
          typeof x.slug === "string" &&
          typeof x.name === "string" &&
          typeof x.username === "string"
      )
      .slice(0, MAX_COMPARE_SLOTS);
  } catch {
    return [];
  }
}

function writeToStorage(slots: CompareSlot[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slots));
  } catch {
    // Quota exceeded / disabled - ignore silently, the tray still works in-memory.
  }
}

export function CompareTrayProvider({ children }: { children: ReactNode }) {
  const [slots, setSlots] = useState<CompareSlot[]>(() => readFromStorage());

  useEffect(() => {
    writeToStorage(slots);
  }, [slots]);

  // Cross-tab sync: another tab mutating the tray should reflect here.
  useEffect(() => {
    function handleStorage(e: StorageEvent) {
      if (e.key !== STORAGE_KEY) return;
      setSlots(readFromStorage());
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const add = useCallback<CompareTrayContextValue["add"]>((influencer) => {
    const slot = slotFromInfluencer(influencer);
    let result: { ok: boolean; reason?: "duplicate" | "full" } = { ok: true };
    setSlots((prev) => {
      if (prev.some((s) => s.slug === slot.slug)) {
        result = { ok: false, reason: "duplicate" };
        return prev;
      }
      if (prev.length >= MAX_COMPARE_SLOTS) {
        result = { ok: false, reason: "full" };
        return prev;
      }
      return [...prev, slot];
    });
    return result;
  }, []);

  const remove = useCallback<CompareTrayContextValue["remove"]>((slug) => {
    setSlots((prev) => prev.filter((s) => s.slug !== slug));
  }, []);

  const clear = useCallback(() => setSlots([]), []);

  const has = useCallback<CompareTrayContextValue["has"]>(
    (slug) => slots.some((s) => s.slug === slug),
    [slots]
  );

  const value = useMemo<CompareTrayContextValue>(
    () => ({ slots, add, remove, clear, has, isFull: slots.length >= MAX_COMPARE_SLOTS }),
    [slots, add, remove, clear, has]
  );

  return <CompareTrayContext.Provider value={value}>{children}</CompareTrayContext.Provider>;
}

export function useCompareTray(): CompareTrayContextValue {
  const ctx = useContext(CompareTrayContext);
  if (!ctx) {
    throw new Error("useCompareTray must be used within a <CompareTrayProvider>.");
  }
  return ctx;
}
