/**
 * Browser token store.
 *
 * Tokens are always persisted to cookies so page reloads stay signed in. The
 * optional `persistent` flag controls cookie lifetime:
 *   - persistent=true  → Max-Age set (survives browser restart)
 *   - persistent=false → session cookie (cleared when browser closes)
 *
 * In-memory copy is kept for fast reads during a single tab lifetime.
 */

const ACCESS_KEY = "trendly_access_token";
const REFRESH_KEY = "trendly_refresh_token";
const PERSIST_FLAG_KEY = "trendly_persist";

const PERSISTENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

let memoryAccess: string | null = null;
let memoryRefresh: string | null = null;

function cookieFlags(persistent: boolean): string {
  const secure =
    typeof window !== "undefined" && window.location?.protocol === "https:" ? "; Secure" : "";
  const maxAge = persistent ? `; Max-Age=${PERSISTENT_MAX_AGE_SECONDS}` : "";
  return `; Path=/; SameSite=Lax${secure}${maxAge}`;
}

function readCookie(key: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp("(?:^|; )" + key + "=([^;]*)"));
  return match ? decodeURIComponent(match[1]) : null;
}

function writeCookie(key: string, value: string | null, persistent: boolean): void {
  if (typeof document === "undefined") return;
  if (value === null) {
    document.cookie = `${key}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT`;
  } else {
    document.cookie = `${key}=${encodeURIComponent(value)}${cookieFlags(persistent)}`;
  }
}

export const tokenStore = {
  getAccessToken(): string | null {
    return memoryAccess ?? readCookie(ACCESS_KEY);
  },

  getRefreshToken(): string | null {
    return memoryRefresh ?? readCookie(REFRESH_KEY);
  },

  /**
   * Persist tokens. `persistent=true` → survives browser restart.
   * Called after signup/verify/login. Also used by the refresh flow to replace
   * rotated tokens (inherits previous persistence flag automatically).
   */
  setTokens(accessToken: string, refreshToken: string, persistent?: boolean): void {
    memoryAccess = accessToken;
    memoryRefresh = refreshToken;

    const isPersistent =
      persistent !== undefined ? persistent : readCookie(PERSIST_FLAG_KEY) === "1";

    writeCookie(ACCESS_KEY, accessToken, isPersistent);
    writeCookie(REFRESH_KEY, refreshToken, isPersistent);
    writeCookie(PERSIST_FLAG_KEY, isPersistent ? "1" : "0", isPersistent);
  },

  clearTokens(): void {
    memoryAccess = null;
    memoryRefresh = null;
    writeCookie(ACCESS_KEY, null, false);
    writeCookie(REFRESH_KEY, null, false);
    writeCookie(PERSIST_FLAG_KEY, null, false);
  },

  hasTokens(): boolean {
    return !!(this.getAccessToken() && this.getRefreshToken());
  },
};
