import { catalog } from "@/lib/catalog.ts";
import { AccountDialog } from "@/components/AccountDialog.tsx";
import { AccountsProvider } from "@/components/AccountsProvider.tsx";
import { AlertSignup } from "@/components/AlertSignup.tsx";
import { Footer } from "@/components/Footer.tsx";
import { GearBrowser } from "@/components/GearBrowser.tsx";
import { Header } from "@/components/Header.tsx";
import { StatsPanel } from "@/components/StatsPanel.tsx";

export default function App() {
  return (
    <AccountsProvider>
      <div className="flex min-h-dvh flex-col">
        <a
          href="#gear"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
        >
          Skip to gear
        </a>
        <Header />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-4 pb-10">
          {catalog.ok ? (
            <GearBrowser products={catalog.products} />
          ) : (
            <CatalogError message={catalog.error} />
          )}
          <AlertSignup />
          <StatsPanel />
        </main>
        <Footer />
      </div>
      <AccountDialog />
    </AccountsProvider>
  );
}

function CatalogError({ message }: { message: string }) {
  return (
    <div
      id="gear"
      role="alert"
      className="rounded-2xl border border-white/10 bg-white/5 px-4 py-10 text-center"
    >
      <h2 className="text-lg font-semibold tracking-tight">
        The gear list needs a fix
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#cfc8bc]">
        {message}
      </p>
    </div>
  );
}
