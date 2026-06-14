import i18n from "@/i18n";
import { ApiError, type ApiErrorBody } from "@/shared/types/api";
import { tokenStore } from "@/shared/api/token-store";
import { ROUTES } from "@/shared/constants";

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "";

function currentAcceptLanguage(): string {
  const lng = (i18n.resolvedLanguage ?? i18n.language ?? "uz").toLowerCase();
  if (lng.startsWith("ru")) return "ru-RU,ru;q=0.9";
  if (lng.startsWith("en")) return "en-US,en;q=0.9";
  return "uz-UZ,uz;q=0.9";
}

const API_ENDPOINTS = {
  refreshToken: "/api/v1/auth/refresh",
} as const;

let refreshPromise: Promise<TokenResponse> | null = null;

function parseRetryAfterSeconds(value: string | null): number | null {
  if (!value) return null;
  const numeric = Number(value);
  if (Number.isFinite(numeric) && numeric > 0) return Math.floor(numeric);
  const date = new Date(value);
  const ms = date.getTime();
  if (!Number.isFinite(ms)) return null;
  const diffSeconds = Math.ceil((ms - Date.now()) / 1000);
  return diffSeconds > 0 ? diffSeconds : null;
}

async function parseErrorBody(
  response: Response
): Promise<{ body?: ApiErrorBody; traceId?: string }> {
  const text = await response.text();
  if (!text) return {};
  try {
    const json = JSON.parse(text) as unknown;
    if (json && typeof json === "object") {
      const obj = json as Record<string, unknown>;
      const body: ApiErrorBody = {
        detail: typeof obj.detail === "string" ? obj.detail : undefined,
        title: typeof obj.title === "string" ? obj.title : undefined,
        message: typeof obj.message === "string" ? obj.message : undefined,
        errors:
          Array.isArray(obj.errors) || (obj.errors && typeof obj.errors === "object")
            ? (obj.errors as ApiErrorBody["errors"])
            : undefined,
        requiresVerification: obj.requiresVerification === true,
      };
      const traceId = typeof obj.traceId === "string" ? obj.traceId : undefined;
      return { body, traceId };
    }
  } catch {
    // non-JSON body - return the raw text as a message
    return { body: { message: text } };
  }
  return {};
}

async function doRequest<T>(
  path: string,
  options: RequestInit & { skipAuth?: boolean; skipRefresh?: boolean } = {}
): Promise<T> {
  const { skipAuth, skipRefresh, ...init } = options;
  const url = `${API_BASE_URL}${path}`;

  const isFormData = init.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    "Accept-Language": currentAcceptLanguage(),
    ...(init.headers as Record<string, string> | undefined),
  };

  if (!skipAuth) {
    const token = tokenStore.getAccessToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const response = await fetch(url, { ...init, headers });

  if (response.status === 429) {
    const retryAfterSeconds = parseRetryAfterSeconds(response.headers.get("retry-after"));
    if (typeof window !== "undefined") {
      const currentPath =
        window.location?.pathname?.toLowerCase?.() ?? window.location?.pathname ?? "";
      if (currentPath !== ROUTES.TooManyRequests) {
        const target =
          retryAfterSeconds && retryAfterSeconds > 0
            ? `${ROUTES.TooManyRequests}?wait=${encodeURIComponent(String(retryAfterSeconds))}`
            : ROUTES.TooManyRequests;
        window.location.replace(target);
      }
    }
    const parsed = await parseErrorBody(response);
    throw new ApiError(
      parsed.body?.message ??
        parsed.body?.title ??
        response.statusText ??
        `Request failed: ${response.status}`,
      response.status,
      parsed.body,
      parsed.traceId
    );
  }

  if (response.status === 401 && !skipRefresh) {
    const refreshToken = tokenStore.getRefreshToken();
    if (refreshToken) {
      try {
        if (!refreshPromise) {
          refreshPromise = doRequest<TokenResponse>(API_ENDPOINTS.refreshToken, {
            method: "POST",
            body: JSON.stringify({ refreshToken }),
            skipAuth: true,
            skipRefresh: true,
          });
        }
        const refreshed = await refreshPromise;
        tokenStore.setTokens(refreshed.accessToken, refreshed.refreshToken);
        return doRequest<T>(path, { ...options, skipRefresh: true });
      } catch {
        tokenStore.clearTokens();
      } finally {
        refreshPromise = null;
      }
    }
    const parsed = await parseErrorBody(response);
    throw new ApiError(
      parsed.body?.message ?? parsed.body?.title ?? "Unauthorized",
      response.status,
      parsed.body,
      parsed.traceId
    );
  }

  if (!response.ok) {
    const parsed = await parseErrorBody(response);
    throw new ApiError(
      parsed.body?.message ??
        parsed.body?.title ??
        response.statusText ??
        `Request failed: ${response.status}`,
      response.status,
      parsed.body,
      parsed.traceId
    );
  }

  const contentType = response.headers.get("content-type");
  if (contentType?.includes("application/json")) {
    return response.json() as Promise<T>;
  }
  return undefined as unknown as T;
}

/** Local TokenResponse to avoid a circular import from auth/api/types. */
interface TokenResponse {
  accessToken: string;
  refreshToken: string;
}

export async function apiClient<T>(
  path: string,
  options?: RequestInit & { skipAuth?: boolean }
): Promise<T> {
  return doRequest<T>(path, options);
}
