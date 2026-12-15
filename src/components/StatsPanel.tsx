import { useEffect, useState, useSyncExternalStore } from "react";
import { catalog } from "@/lib/catalog.ts";
import { accountsEnabled, api, authHeaders, saveStatsToken, statsToken } from "@/lib/accounts-api.ts";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";

type ClickRow = { asin: string; clicks: number; name: string };

export function StatsPanel() {
  const hash = useSyncExternalStore(subscribeHash, readHash, () => "");
  const open = accountsEnabled && hash === "#stats";
  const [code, setCode] = useState("");
  const [unlocked, setUnlocked] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [signups, setSignups] = useState<number | null>(null);
  const [clicks, setClicks] = useState<ClickRow[] | null>(null);
  const token = locked ? null : (unlocked ?? (open ? statsToken() : null));

  useEffect(() => {
    if (!open) return;
    document.getElementById("stats")?.scrollIntoView({ block: "start" });
  }, [open]);

  useEffect(() => {
    if (!token) return;
    let cancel = false;
    void api("/api/stats", { headers: authHeaders(token) })
      .then(async (response) => {
        if (response.status === 401 || response.status === 503) {
          saveStatsToken(null);
          if (!cancel) {
            setLocked(true);
            setUnlocked(null);
            if (response.status === 503) setError("Pocket stats stay closed until a stats code is set.");
          }
          return;
        }
        if (!response.ok) throw new Error("down");
        const body: unknown = await response.json();
        if (!isStats(body) || cancel) return;
        setSignups(body.signups);
        setClicks(nameClicks(body.clicks));
        setError(null);
      })
      .catch(() => {
        if (!cancel) setError("The account service isn't reachable.");
      });
    return () => {
      cancel = true;
    };
  }, [token]);

  if (!accountsEnabled) return null;
  if (!open) return <div id="stats" />;

  return (
    <section
      id="stats"
      aria-labelledby="stats-heading"
      className="mt-8 scroll-mt-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="stats-heading" className="text-lg font-semibold tracking-tight">
          Pocket stats
        </h2>
        {token ? (
          <button
            type="button"
            className="text-sm font-medium text-[#e0a15a] underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => {
              saveStatsToken(null);
              setLocked(true);
              setUnlocked(null);
              setClicks(null);
              setSignups(null);
            }}
          >
            Hide stats
          </button>
        ) : null}
      </div>
      <p className="mt-1 max-w-xl text-sm leading-relaxed text-[#cfc8bc]">
        Top Amazon clicks and how many alert emails are saved. This view is private.
      </p>
      {token && clicks && signups !== null ? (
        <div className="mt-4 flex flex-col gap-3">
          <p className="text-sm text-[#f4efe8]">
            {signups === 0
              ? "No alert emails yet."
              : signups === 1
                ? "1 alert email saved."
                : `${signups} alert emails saved.`}
          </p>
          {clicks.length === 0 ? (
            <p className="text-sm text-[#cfc8bc]">No Amazon clicks yet.</p>
          ) : (
            <ol className="flex flex-col gap-2">
              {clicks.map((row) => (
                <li
                  key={row.asin}
                  className="flex items-baseline justify-between gap-3 rounded-xl border border-white/10 bg-[#101317] px-3 py-2.5"
                >
                  <span className="min-w-0 text-sm leading-snug font-medium">{row.name}</span>
                  <span className="shrink-0 text-sm text-[#e0a15a]">
                    {row.clicks} {row.clicks === 1 ? "click" : "clicks"}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      ) : (
        <form
          className="mt-4 flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            if (pending) return;
            setPending(true);
            setError(null);
            void api("/api/stats", {
              method: "POST",
              body: JSON.stringify({ code }),
            })
              .then(async (response) => {
                if (response.status === 503) {
                  setError("Pocket stats stay closed until a stats code is set.");
                  return;
                }
                if (response.status === 401) {
                  setError("That code doesn't open stats.");
                  return;
                }
                if (!response.ok) {
                  setError("The account service isn't reachable.");
                  return;
                }
                const body: unknown = await response.json();
                if (!isToken(body)) {
                  setError("The account service isn't reachable.");
                  return;
                }
                saveStatsToken(body.token);
                setLocked(false);
                setUnlocked(body.token);
                setCode("");
              })
              .catch(() => setError("The account service isn't reachable."))
              .finally(() => setPending(false));
          }}
        >
          <label className="sr-only" htmlFor="stats-code">
            Stats code
          </label>
          <Input
            id="stats-code"
            type="password"
            autoComplete="off"
            value={code}
            placeholder="Stats code"
            onChange={(event) => setCode(event.target.value)}
            className="sm:max-w-xs"
          />
          <Button type="submit" className="rounded-full" disabled={pending || code.trim() === ""}>
            {pending ? "Checking" : "Open stats"}
          </Button>
        </form>
      )}
      {error ? (
        <p role="alert" className="mt-2 text-sm text-[#e7b2a4]">
          {error}
        </p>
      ) : null}
    </section>
  );
}

function subscribeHash(onStoreChange: () => void) {
  window.addEventListener("hashchange", onStoreChange);
  return () => window.removeEventListener("hashchange", onStoreChange);
}

function readHash() {
  return window.location.hash;
}

function nameClicks(rows: { asin: string; clicks: number }[]): ClickRow[] {
  const names = new Map<string, string>();
  if (catalog.ok) {
    for (const product of catalog.products) names.set(product.asin, product.name);
  }
  return rows.map((row) => ({
    asin: row.asin,
    clicks: row.clicks,
    name: names.get(row.asin) ?? row.asin,
  }));
}

function isStats(body: unknown): body is { signups: number; clicks: { asin: string; clicks: number }[] } {
  if (typeof body !== "object" || body === null || !("signups" in body) || !("clicks" in body)) {
    return false;
  }
  return (
    typeof body.signups === "number" &&
    Array.isArray(body.clicks) &&
    body.clicks.every(
      (row) =>
        typeof row === "object" &&
        row !== null &&
        "asin" in row &&
        "clicks" in row &&
        typeof row.asin === "string" &&
        typeof row.clicks === "number",
    )
  );
}

function isToken(body: unknown): body is { token: string } {
  return typeof body === "object" && body !== null && "token" in body && typeof body.token === "string";
}
