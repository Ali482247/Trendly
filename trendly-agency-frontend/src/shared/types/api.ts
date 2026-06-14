/**
 * Shared API error model.
 *
 * Backend returns RFC 7807 ProblemDetails for non-2xx:
 *   { type, title, status, detail, traceId, ... }
 * where `detail` carries our machine-readable error code (e.g. "code.invalid").
 *
 * Legacy shapes `{ message, errors[] }` are also parsed for back-compat.
 */

export interface ApiErrorBody {
  /** RFC 7807 "detail" - our error code, e.g. "code.invalid" */
  detail?: string;
  /** RFC 7807 "title" - human-readable summary like "Bad Request" */
  title?: string;
  /** Legacy flat message - kept for older endpoints */
  message?: string;
  /** Per-field validation errors */
  errors?: Record<string, string[]> | string[];
  /** Hint that forces re-verification (pre-existing auth contract) */
  requiresVerification?: boolean;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body?: ApiErrorBody,
    public readonly traceId?: string
  ) {
    super(message);
    this.name = "ApiError";
    Object.setPrototypeOf(this, ApiError.prototype);
  }

  /**
   * Machine-readable error code from the backend (e.g. "code.invalid").
   * Used to look up a localized message. `null` when the response didn't include one.
   */
  get code(): string | null {
    return this.body?.detail ?? null;
  }

  /**
   * Best-effort user-facing fallback when no translation exists.
   * Prefers backend-provided text over HTTP status text.
   */
  get displayMessage(): string {
    return this.body?.message ?? this.body?.title ?? this.body?.detail ?? this.message;
  }

  /** Validation errors flattened to string[] - handles both legacy shapes. */
  get validationErrors(): string[] {
    const errors = this.body?.errors;
    if (!errors) return [];
    if (Array.isArray(errors)) return errors;
    return Object.values(errors).flat();
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }
  get isForbidden(): boolean {
    return this.status === 403;
  }
  get isNotFound(): boolean {
    return this.status === 404;
  }
  get isBadRequest(): boolean {
    return this.status === 400;
  }
  get isTooManyRequests(): boolean {
    return this.status === 429;
  }
  get isServerError(): boolean {
    return this.status >= 500;
  }

  get requiresVerification(): boolean {
    return this.body?.requiresVerification === true || this.code === "login.pending_verification";
  }
}
