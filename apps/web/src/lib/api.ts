const API_BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

export type ApiOptions = RequestInit & { auth?: boolean };

let accessToken: string | null = null;

export function setAccessToken(t: string | null) {
  accessToken = t;
  if (typeof window !== "undefined") {
    if (t) sessionStorage.setItem("cf_access_token", t);
    else sessionStorage.removeItem("cf_access_token");
  }
}

export function getAccessToken(): string | null {
  if (accessToken) return accessToken;
  if (typeof window !== "undefined") {
    accessToken = sessionStorage.getItem("cf_access_token");
  }
  return accessToken;
}

export async function api<T = unknown>(path: string, opts: ApiOptions = {}): Promise<T> {
  const headers = new Headers(opts.headers);
  if (!headers.has("Content-Type") && !(opts.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (opts.auth ?? path.startsWith("/api/admin")) {
    const tok = getAccessToken();
    if (tok) headers.set("Authorization", `Bearer ${tok}`);
  }
  const res = await fetch(`${API_BASE}${path}`, { ...opts, headers });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    const msg = errBody.error || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const apiBaseUrl = API_BASE;
