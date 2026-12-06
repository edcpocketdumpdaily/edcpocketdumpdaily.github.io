import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { site, socialLinks, type SocialId } from "@/lib/site.ts";
import { cn } from "@/lib/utils.ts";

const externalRel = "noopener noreferrer";

export function HeaderSocialLinks() {
  return (
    <nav
      aria-label="Social profiles"
      className="flex flex-wrap items-center gap-1 min-[360px]:gap-1.5 md:shrink-0 md:flex-nowrap md:gap-2"
    >
      {socialLinks.map((link) => (
        <Button
          key={link.id}
          asChild
          variant="outline"
          size="sm"
          className="gap-1 rounded-full px-2 text-[13px] min-[360px]:px-2.5 md:gap-2 md:px-3 md:text-sm"
        >
          <a href={link.href} target="_blank" rel={externalRel}>
            <SocialIcon id={link.id} />
            {link.label}
            <ArrowUpRight aria-hidden="true" className="hidden md:block" />
          </a>
        </Button>
      ))}
    </nav>
  );
}

export function FooterSocialLinks() {
  return (
    <nav aria-label="Social profiles">
      <ul className="flex flex-col gap-2.5 lg:flex-row lg:flex-wrap lg:gap-x-5 lg:gap-y-2">
        {socialLinks.map((link) => (
          <li key={link.id} className="max-w-full">
            <a
              className="inline-flex max-w-full items-center gap-1.5 text-sm font-medium text-[#e0a15a] underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
              href={link.href}
              target="_blank"
              rel={externalRel}
            >
              <SocialIcon id={link.id} className="shrink-0" />
              <span className="min-w-0">
                {site.handle} on {link.label}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function SocialIcon({ id, className }: { id: SocialId; className?: string }) {
  const classes = cn("size-4", className);
  if (id === "youtube") return <YouTubeIcon className={classes} />;
  if (id === "instagram") return <InstagramIcon className={classes} />;
  return <TikTokIcon className={classes} />;
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="currentColor"
        d="M14.2 3h2.15a5.6 5.6 0 0 0 3.9 3.55V8.8a8 8 0 0 1-3.9-1.05v6.85a5.6 5.6 0 1 1-5.6-5.6c.3 0 .6.03.9.08v2.25a3.4 3.4 0 0 0-.9-.12 3.35 3.35 0 1 0 3.35 3.35V3z"
      />
    </svg>
  );
}

function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="currentColor"
        d="M23.5 6.2a3 3 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3 3 0 0 0 .5 6.2 31.8 31.8 0 0 0 0 12a31.8 31.8 0 0 0 .5 5.8 3 3 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3 3 0 0 0 2.12-2.14A31.8 31.8 0 0 0 24 12a31.8 31.8 0 0 0-.5-5.8zM9.75 15.57V8.43L15.84 12l-6.09 3.57z"
      />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3H8z"
      />
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M12 8.2a3.8 3.8 0 1 1 0 7.6 3.8 3.8 0 0 1 0-7.6zm0 2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6z"
      />
      <circle cx="17.25" cy="6.75" r="1.05" fill="currentColor" />
    </svg>
  );
}
