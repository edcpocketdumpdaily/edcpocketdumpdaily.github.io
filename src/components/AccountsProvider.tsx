import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  accountsEnabled,
  api,
  authHeaders,
  normalizeEmail,
  saveSessionToken,
  sessionToken,
} from "@/lib/accounts-api.ts";

type Status = "off" | "loading" | "ready" | "offline";

type AccountsValue = {
  enabled: boolean;
  status: Status;
  email: string | null;
  favorites: ReadonlySet<string>;
  signInOpen: boolean;
  openSignIn: () => void;
  closeSignIn: () => void;
  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  toggleFavorite: (asin: string) => Promise<void>;
  trackClick: (asin: string) => void;
};

const AccountsContext = createContext<AccountsValue | null>(null);

export function AccountsProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>(accountsEnabled ? "loading" : "off");
  const [email, setEmail] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<ReadonlySet<string>>(new Set());
  const [signInOpen, setSignInOpen] = useState(false);
  const [pendingAsin, setPendingAsin] = useState<string | null>(null);

  const applyFavorites = useCallback((asins: string[]) => {
    setFavorites(new Set(asins));
  }, []);

  const loadFavorites = useCallback(
    async (token: string) => {
      const response = await api("/api/favorites", { headers: authHeaders(token) });
      if (!response.ok) return [];
      const body: unknown = await response.json();
      if (!isAsinList(body)) return [];
      applyFavorites(body.asins);
      return body.asins;
    },
    [applyFavorites],
  );

  useEffect(() => {
    if (!accountsEnabled) return;
    let cancel = false;
    const token = sessionToken();
    void (async () => {
      try {
        const health = await api("/api/health");
        if (!health.ok) throw new Error("down");
        if (!token) {
          if (!cancel) setStatus("ready");
          return;
        }
        const session = await api("/api/session", { headers: authHeaders(token) });
        if (session.status === 401) {
          saveSessionToken(null);
          if (!cancel) setStatus("ready");
          return;
        }
        if (!session.ok) throw new Error("down");
        const body: unknown = await session.json();
        const signedIn = readEmail(body);
        if (!signedIn) throw new Error("down");
        if (cancel) return;
        setEmail(signedIn);
        setStatus("ready");
        await loadFavorites(token);
      } catch {
        if (!cancel) setStatus("offline");
      }
    })();
    return () => {
      cancel = true;
    };
  }, [loadFavorites]);

  const toggleSaved = useCallback(
    async (asin: string, token: string) => {
      const response = await api("/api/favorites", {
        method: "POST",
        headers: authHeaders(token),
        body: JSON.stringify({ asin }),
      });
      if (response.status === 401) {
        saveSessionToken(null);
        setEmail(null);
        setFavorites(new Set());
        setSignInOpen(true);
        return;
      }
      if (!response.ok) return;
      const body: unknown = await response.json();
      if (isAsinList(body)) applyFavorites(body.asins);
    },
    [applyFavorites],
  );

  const signIn = useCallback(
    async (rawEmail: string, rawPassword: string) => {
      const nextEmail = normalizeEmail(rawEmail);
      if (!nextEmail) return "That email doesn't look right.";
      if (rawPassword.length < 10 || rawPassword.length > 200) return "Use at least 10 characters.";
      try {
        const response = await api("/api/session", {
          method: "POST",
          body: JSON.stringify({ email: nextEmail, password: rawPassword }),
        });
        if (response.status === 400) {
          const body: unknown = await response.json().catch(() => null);
          if (isErrorCode(body, "invalid_password")) return "Use at least 10 characters.";
          return "That email doesn't look right.";
        }
        if (response.status === 401) return "That email and password don't match.";
        if (response.status === 429) return "Too many tries. Wait a few minutes and try again.";
        if (!response.ok) return "The account service isn't reachable.";
        const body: unknown = await response.json();
        if (!isSession(body)) return "The account service isn't reachable.";
        saveSessionToken(body.token);
        setEmail(body.email);
        setStatus("ready");
        setSignInOpen(false);
        const saved = await loadFavorites(body.token);
        if (pendingAsin && !saved.includes(pendingAsin)) {
          await toggleSaved(pendingAsin, body.token);
        }
        setPendingAsin(null);
        return null;
      } catch {
        return "The account service isn't reachable.";
      }
    },
    [loadFavorites, pendingAsin, toggleSaved],
  );

  const signOut = useCallback(async () => {
    const token = sessionToken();
    saveSessionToken(null);
    setEmail(null);
    setFavorites(new Set());
    if (!token) return;
    try {
      await api("/api/session", { method: "DELETE", headers: authHeaders(token) });
    } catch {
      /* the local session is already gone */
    }
  }, []);

  const toggleFavorite = useCallback(
    async (asin: string) => {
      if (status === "loading") return;
      const token = sessionToken();
      if (!email || !token) {
        setPendingAsin(asin);
        setSignInOpen(true);
        return;
      }
      await toggleSaved(asin, token);
    },
    [email, status, toggleSaved],
  );

  const trackClick = useCallback((asin: string) => {
    if (!accountsEnabled) return;
    void api("/api/clicks", {
      method: "POST",
      body: JSON.stringify({ asin }),
    }).catch(() => undefined);
  }, []);

  const value = useMemo<AccountsValue>(
    () => ({
      enabled: accountsEnabled,
      status,
      email,
      favorites,
      signInOpen,
      openSignIn: () => setSignInOpen(true),
      closeSignIn: () => setSignInOpen(false),
      signIn,
      signOut,
      toggleFavorite,
      trackClick,
    }),
    [email, favorites, signIn, signInOpen, signOut, status, toggleFavorite, trackClick],
  );

  return <AccountsContext.Provider value={value}>{children}</AccountsContext.Provider>;
}

export function useAccounts(): AccountsValue {
  const value = useContext(AccountsContext);
  if (!value) {
    throw new Error("useAccounts must be used inside AccountsProvider");
  }
  return value;
}

function readEmail(body: unknown): string | null {
  if (typeof body !== "object" || body === null || !("email" in body)) return null;
  return typeof body.email === "string" ? body.email : null;
}

function isErrorCode(body: unknown, code: string): boolean {
  return (
    typeof body === "object" &&
    body !== null &&
    "error" in body &&
    body.error === code
  );
}

function isSession(body: unknown): body is { email: string; token: string } {
  return (
    typeof body === "object" &&
    body !== null &&
    "email" in body &&
    "token" in body &&
    typeof body.email === "string" &&
    typeof body.token === "string"
  );
}

function isAsinList(body: unknown): body is { asins: string[] } {
  return (
    typeof body === "object" &&
    body !== null &&
    "asins" in body &&
    Array.isArray(body.asins) &&
    body.asins.every((asin) => typeof asin === "string")
  );
}
