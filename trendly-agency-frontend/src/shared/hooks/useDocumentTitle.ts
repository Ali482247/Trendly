import { useEffect } from "react";

const APP_NAME = "Trendly";
const DEFAULT_TITLE = APP_NAME;

export function useDocumentTitle(title: string | undefined | null): void {
  useEffect(() => {
    const trimmed = typeof title === "string" ? title.trim() : "";
    document.title = trimmed ? `${trimmed} · ${APP_NAME}` : DEFAULT_TITLE;

    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title]);
}
