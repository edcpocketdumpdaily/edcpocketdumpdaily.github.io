export const site = {
  name: "EDC Pocket Dump Daily",
  handle: "@edcpocketdumpdaily",
  tagline: "What came out of the pocket today.",
  tiktokUrl: "https://www.tiktok.com/@edcpocketdumpdaily",
  disclosure: "As an Amazon Associate I earn from qualifying purchases.",
} as const;

/** Resolves a public-folder path against Vite's base URL. */
export function assetUrl(path: string): string {
  if (!path) return "";
  if (/^[a-z][a-z0-9+.-]*:/i.test(path)) return path;
  const base = import.meta.env.BASE_URL || "/";
  const normalized = base.endsWith("/") ? base : `${base}/`;
  return `${normalized}${path.replace(/^\/+/, "")}`;
}
