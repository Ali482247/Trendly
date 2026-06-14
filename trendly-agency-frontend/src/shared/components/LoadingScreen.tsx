export function LoadingScreen() {
  return (
    <div className="bg-background flex h-screen w-screen flex-col items-center justify-center gap-2">
      <div className="relative flex items-center justify-center">
        <img src="/logo-wordmark.svg" alt="Trendly" className="relative z-10 h-10 w-auto" />
      </div>

      <div className="bg-muted h-1 w-32 overflow-hidden rounded-full">
        <div className="bg-primary h-full w-full origin-left animate-[loading-bar_1.5s_infinite_ease-in-out]" />
      </div>
    </div>
  );
}
