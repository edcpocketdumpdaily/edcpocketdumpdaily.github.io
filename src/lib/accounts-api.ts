import { normalizeEmail } from "@/lib/email.ts";

const SESSION_KEY = "edc.session";
const STATS_KEY = "edc.stats";

export const accountsEnabled =
  import.meta.env.DEV || (import.meta.env.VITE_API_BASE ?? "").trim() !== "";

export function apiUrl(path: string): string {
  const base = (import.meta.env.VITE_API_BASE ?? "").trim().replace(/\/$/, "");
  return `${base}${path}`;
}

export function sessionToken(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function saveSessionToken(token: string | null) {
  try {
    if (token) localStorage.setItem(SESSION_KEY, token);
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    /* private mode can reject storage */
  }
}

export function statsToken(): string | null {
  try {
    return sessionStorage.getItem(STATS_KEY);
  } catch {
    return null;
  }
}

export function saveStatsToken(token: string | null) {
  try {
    if (token) sessionStorage.setItem(STATS_KEY, token);
    else sessionStorage.removeItem(STATS_KEY);
  } catch {
    /* private mode can reject storage */
  }
}

export async function api(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.body != null && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }
  headers.set("accept", "application/json");
  return fetch(apiUrl(path), { ...init, headers, cache: "no-store" });
}

export function authHeaders(token: string | null): HeadersInit {
  return token ? { authorization: `Bearer ${token}` } : {};
}

export { normalizeEmail };
