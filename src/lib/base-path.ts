/**
 * Local builds leave VITE_BASE_PATH unset and stay at `/`. GitHub Actions
 * sets it from actions/configure-pages. An org site such as
 * https://edcpocketdumpdaily.github.io/ gets an empty base_path; that must
 * fall back to `/` so asset URLs stay absolute. A project site gets a
 * subpath such as `/edc-pocket-dump`. Vite needs a leading and trailing slash.
 */
export function siteBase(value: string | undefined): string {
  const raw = value?.trim() ?? "";
  if (raw === "" || raw === "/") return "/";
  const withLeading = raw.startsWith("/") ? raw : `/${raw}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}
