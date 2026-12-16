import { spawnSync } from "node:child_process";

// GitHub Pages always builds the static storefront, even if a database URL
// is present in that environment. Grok Build's publish sets a hosting signal
// and should build the account service instead.
const onPages = process.env.GITHUB_ACTIONS === "true";
const hosted =
  !onPages &&
  Boolean(
    process.env.VERCEL ||
      process.env.CURSOR_APP_ID ||
      process.env.DATABASE_URL?.trim(),
  );
const script = hosted ? "build:hosted" : "build:pages";
const result = spawnSync("npm", ["run", script], { stdio: "inherit" });
process.exit(result.status ?? 1);
