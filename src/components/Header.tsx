import { AccountButton } from "@/components/AccountDialog.tsx";
import { HeaderSocialLinks } from "@/components/SocialLinks.tsx";
import { accountsEnabled } from "@/lib/accounts-api.ts";
import { site } from "@/lib/site.ts";

export function Header() {
  return (
    <header className="border-b border-[#e0a15a]/35 bg-[#101317] pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 md:flex-row md:items-center">
        <a href="#gear" className="flex min-w-0 flex-1 items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <Mark />
          <span className="min-w-0">
            <span className="block text-[12px] font-medium tracking-wide text-[#e0a15a]">
              {site.handle}
            </span>
            <h1 className="text-[15px] leading-tight font-semibold tracking-tight text-balance sm:text-lg">
              {site.name}
            </h1>
            <span className="mt-0.5 block text-[13px] leading-snug text-pretty text-[#cfc8bc]">
              {site.tagline}
            </span>
          </span>
        </a>
        {accountsEnabled ? (
          <div className="flex flex-wrap items-center gap-2 md:shrink-0">
            <HeaderSocialLinks />
            <AccountButton />
          </div>
        ) : (
          <HeaderSocialLinks />
        )}
      </div>
      <p className="mx-auto max-w-6xl px-4 pb-2.5 text-[12px] leading-snug text-[#cfc8bc] sm:text-[13px]">
        {site.disclosure}
      </p>
    </header>
  );
}

function Mark() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className="size-10 shrink-0">
      <rect width="40" height="40" rx="12" fill="#241c16" />
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="11.25"
        fill="none"
        stroke="#e0a15a"
        strokeOpacity="0.9"
      />
      <text
        x="20"
        y="25"
        textAnchor="middle"
        fill="#f4efe8"
        fontFamily="system-ui, sans-serif"
        fontSize="11"
        fontWeight="700"
        letterSpacing="0.5"
      >
        EDC
      </text>
    </svg>
  );
}
