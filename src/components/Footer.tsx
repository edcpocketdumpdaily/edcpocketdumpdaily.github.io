import { site } from "@/lib/site.ts";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10 pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8">
        <p className="text-base font-semibold tracking-tight">{site.name}</p>
        <p className="max-w-xl text-[15px] leading-relaxed text-foreground">
          {site.disclosure}
        </p>
        <p className="max-w-xl text-sm leading-relaxed text-[#cfc8bc]">
          Each gear link opens Amazon in a new tab. Price and availability are
          set there and can change.
        </p>
        <p>
          <a
            className="text-sm font-medium text-[#e0a15a] underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            href={site.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {site.handle} on TikTok
          </a>
        </p>
      </div>
    </footer>
  );
}
