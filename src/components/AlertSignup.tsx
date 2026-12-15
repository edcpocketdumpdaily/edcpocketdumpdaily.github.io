import { useState } from "react";
import { useAccounts } from "@/components/AccountsProvider.tsx";
import { api, normalizeEmail } from "@/lib/accounts-api.ts";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";

export function AlertSignup() {
  const accounts = useAccounts();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (!accounts.enabled) return null;

  const offline = accounts.status === "offline";

  return (
    <section
      aria-labelledby="alerts-heading"
      className="mt-8 rounded-2xl border border-white/10 bg-white/5 px-4 py-5"
    >
      <h2 id="alerts-heading" className="text-lg font-semibold tracking-tight">
        New drop alerts
      </h2>
      <p className="mt-1 max-w-xl text-sm leading-relaxed text-[#cfc8bc]">
        Leave an email for the next pocket dump. It is saved here. Nothing is sent yet.
      </p>
      <form
        className="mt-3 flex flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          if (pending || offline) return;
          const nextEmail = normalizeEmail(email);
          if (!nextEmail) {
            setError("That email doesn't look right.");
            setMessage(null);
            return;
          }
          setPending(true);
          setError(null);
          void api("/api/alerts", {
            method: "POST",
            body: JSON.stringify({ email: nextEmail }),
          })
            .then((response) => {
              if (!response.ok) {
                setError("The account service isn't reachable.");
                setMessage(null);
                return;
              }
              setEmail("");
              setMessage("Saved. Nothing is emailed yet.");
            })
            .catch(() => {
              setError("The account service isn't reachable.");
              setMessage(null);
            })
            .finally(() => setPending(false));
        }}
      >
        <label className="sr-only" htmlFor="alert-email">
          Email for new drop alerts
        </label>
        <Input
          id="alert-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          required
          value={email}
          placeholder="you@example.com"
          onChange={(event) => setEmail(event.target.value)}
          className="sm:max-w-sm"
        />
        <Button type="submit" className="rounded-full sm:w-auto" disabled={pending || offline}>
          {pending ? "Saving" : "Save my email"}
        </Button>
      </form>
      {offline ? (
        <p role="status" className="mt-2 text-sm text-[#e7b2a4]">
          Alert signup connects when the account service is up.
        </p>
      ) : null}
      {message ? (
        <p role="status" className="mt-2 text-sm text-[#e0a15a]">
          {message}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-2 text-sm text-[#e7b2a4]">
          {error}
        </p>
      ) : null}
    </section>
  );
}
