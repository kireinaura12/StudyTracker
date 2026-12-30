/** Typed API client with HttpOnly cookie credentials and transparent 401 refresh. */

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string[]>;

  constructor(
    status: number,
    message: string,
    fieldErrors: Record<string, string[]> = {}
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

function extractErrorInfo(body: unknown, fallback: string): {
  message: string;
  fieldErrors: Record<string, string[]>;
} {
  if (!body || typeof body !== "object") {
    return { message: fallback, fieldErrors: {} };
  }

  const record = body as Record<string, unknown>;
  const fieldErrors: Record<string, string[]> = {};
  let message = fallback;

  if (typeof record.detail === "string") {
    message = record.detail;
  } else if (Array.isArray(record.detail) && typeof record.detail[0] === "string") {
    message = record.detail[0];
  } else if (
    Array.isArray(record.non_field_errors) &&
    typeof record.non_field_errors[0] === "string"
  ) {
    message = record.non_field_errors[0];
  }

  for (const [key, val] of Object.entries(record)) {
    if (key === "detail" || key === "non_field_errors") continue;
    if (Array.isArray(val)) {
      const msgs = val.filter((v): v is string => typeof v === "string");
      if (msgs.length > 0) fieldErrors[key] = msgs;
    } else if (typeof val === "string") {
      fieldErrors[key] = [val];
    }
  }

  if (message === fallback) {
    const firstFieldMsg = Object.values(fieldErrors)[0]?.[0];
    if (firstFieldMsg) message = firstFieldMsg;
  }

  return { message, fieldErrors };
}

let refreshPromise: Promise<boolean> | null = null;

async function attemptTokenRefresh(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = fetch("/api/v1/auth/refresh/", {
      method: "POST",
      credentials: "include",
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

const SKIP_REFRESH_PATHS = new Set([
  "/api/v1/auth/login/",
  "/api/v1/auth/refresh/",
  "/api/v1/auth/logout/",
  "/api/v1/auth/activate/",
]);

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  allowRetry = true
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: "include",
  });

  if (res.status === 401 && allowRetry && !SKIP_REFRESH_PATHS.has(path)) {
    const refreshed = await attemptTokenRefresh();
    if (refreshed) {
      return apiRequest<T>(path, options, false);
    }
  }

  let body: unknown = null;
  const contentType = res.headers.get("Content-Type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      body = await res.json();
    } catch {
      body = null;
    }
  }

  if (!res.ok) {
    const { message, fieldErrors } = extractErrorInfo(
      body,
      `Terjadi kesalahan (HTTP ${res.status}).`
    );
    throw new ApiError(res.status, message, fieldErrors);
  }

  return body as T;
}
