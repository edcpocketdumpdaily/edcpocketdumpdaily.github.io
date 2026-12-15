import { useEffect, useId, useRef, useState } from "react";
import { useAccounts } from "@/components/AccountsProvider.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";

export function AccountDialog() {
  const accounts = useAccounts();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (accounts.signInOpen && !dialog.open) dialog.showModal();
    if (!accounts.signInOpen && dialog.open) dialog.close();
  }, [accounts.signInOpen]);

  if (!accounts.enabled) return null;

  const offline = accounts.status === "offline";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="m-auto w-[min(100%,24rem)] max-h-[calc(100dvh-2rem)] rounded-2xl border border-white/12 bg-[#1b2128] p-5 text-foreground shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
      onClose={accounts.closeSignIn}
    >
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (pending || offline) return;
          setPending(true);
          setError(null);
          void accounts.signIn(email, password).then((message) => {
            setError(message);
            setPending(false);
          });
        }}
      >
        <h2 id={titleId} className="text-lg font-semibold tracking-tight">
          Sign in
        </h2>
        <p className="text-sm leading-relaxed text-[#cfc8bc]">
          Use your email and a password to keep My gear on this browser. The first
          visit saves that password for this email.
        </p>
        <label className="flex flex-col gap-1.5 text-sm font-medium" htmlFor="account-email">
          Email
          <Input
            id="account-email"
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
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium" htmlFor="account-password">
          Password
          <Input
            id="account-password"
            type="password"
            autoComplete="current-password"
            required
            minLength={10}
            maxLength={200}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {offline ? (
          <p role="alert" className="text-sm text-[#e7b2a4]">
            The account service isn't reachable. Amazon links still work.
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="text-sm text-[#e7b2a4]">
            {error}
          </p>
        ) : null}
        <div className="mt-1 flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            onClick={accounts.closeSignIn}
          >
            Cancel
          </Button>
          <Button type="submit" className="rounded-full" disabled={pending || offline}>
            {pending ? "Signing in" : "Sign in"}
          </Button>
        </div>
      </form>
    </dialog>
  );
}

export function AccountButton() {
  const accounts = useAccounts();
  if (!accounts.enabled) return null;
  if (accounts.email) {
    return (
      <div className="flex min-w-0 items-center gap-2">
        <span className="max-w-[9rem] truncate text-sm text-[#cfc8bc]" title={accounts.email}>
          {accounts.email}
        </span>
        <button
          type="button"
          className="text-sm font-medium text-[#e0a15a] underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          onClick={() => void accounts.signOut()}
        >
          Sign out
        </button>
      </div>
    );
  }
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="rounded-full"
      onClick={accounts.openSignIn}
    >
      Sign in
    </Button>
  );
}
