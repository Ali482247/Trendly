import { Skeleton } from "@/shared/ui/Skeleton";

/**
 * Skeleton placeholder for the chat sidebar list while the initial chat
 * summary request is in flight. Mirrors ChatPanel's left-rail layout so
 * there's no jarring relayout when real data arrives.
 */
export function ChatListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="flex flex-1 overflow-hidden">
      <aside className="border-border flex w-[340px] shrink-0 flex-col border-r bg-white">
        <div className="flex flex-col gap-3 p-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
        <div className="flex-1 overflow-hidden">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="border-border flex items-center gap-3 border-b px-4 py-3">
              <Skeleton className="size-10 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-3.5 w-2/3" />
                <Skeleton className="h-3 w-5/6" />
              </div>
            </div>
          ))}
        </div>
      </aside>
      <section className="bg-muted/20 flex flex-1 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3 w-60" />
        </div>
      </section>
    </div>
  );
}
