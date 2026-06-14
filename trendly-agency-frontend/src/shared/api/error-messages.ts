import { useTranslation } from "react-i18next";
import { ApiError } from "@/shared/types/api";

/**
 * Resolve a user-facing message for any thrown value.
 *
 * Priority:
 *  1. If it's an `ApiError` with a backend error code (e.g. `code.invalid`),
 *     look up `errors.<code>` in the active locale.
 *  2. Fall back to HTTP-status-class generics (`errors.http.400` etc.).
 *  3. Fall back to whatever text the backend sent (`detail` → `title` → `message`).
 *  4. Fall back to `errors.generic`.
 *
 * Components use the `useApiErrorMessage` hook below; non-component callers
 * can pass a `t` function directly.
 */
export function resolveApiErrorMessage(
  err: unknown,
  t: (key: string, options?: { defaultValue?: string }) => string
): string {
  if (err instanceof ApiError) {
    const code = err.code;
    if (code) {
      const translated = t(`errors.${code}`, { defaultValue: "" });
      if (translated) return translated;
    }

    const statusKey = `errors.http.${err.status}`;
    const byStatus = t(statusKey, { defaultValue: "" });
    if (byStatus) return byStatus;

    if (err.displayMessage && !isRawStatusText(err.displayMessage)) {
      return err.displayMessage;
    }
  }

  if (err instanceof Error && err.message) {
    return err.message;
  }

  return t("errors.generic");
}

export function useApiErrorMessage() {
  const { t } = useTranslation();
  return (err: unknown) => resolveApiErrorMessage(err, t);
}

const RAW_STATUS_TEXTS = new Set([
  "Bad Request",
  "Unauthorized",
  "Forbidden",
  "Not Found",
  "Conflict",
  "Unprocessable Entity",
  "Too Many Requests",
  "Internal Server Error",
  "Bad Gateway",
  "Service Unavailable",
]);

function isRawStatusText(value: string): boolean {
  return RAW_STATUS_TEXTS.has(value);
}
