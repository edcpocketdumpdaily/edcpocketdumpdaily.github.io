import { FooterSocialLinks } from "@/components/SocialLinks.tsx";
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
        <FooterSocialLinks />
      </div>
    </footer>
  );
}
