# EDC Pocket Dump Daily

Static storefront for the TikTok channel [@edcpocketdumpdaily](https://www.tiktok.com/@edcpocketdumpdaily). Viewers open a pocket knife, flashlight, multitool, pen, watch, wallet, or bag from a video and jump to Amazon.

Every Amazon link is tagged with the Associates ID `edcpocketdu0b-20` and opens in a new tab. The public page is still the static GitHub Pages build. Sign-in, saved gear, alert emails, and click counts live in a separate account service (`cursor-app.json`, Postgres) that the page calls when `VITE_API_BASE` is set.

## Catalog

`src/data/products.json` is the gear from the TikTok videos. The page lists the newest `firstSeen` first, then name. Prices are not stored and are not shown. A category with no products is left off the filter row.

## Add or update a product

Edit `src/data/products.json`. One object per piece of gear:

| Field | What to put |
| --- | --- |
| `id` | The ASIN, same as `asin` |
| `asin` | Amazon ASIN, 10 letters or digits |
| `name` | Name viewers saw in the video |
| `category` | One of `Knives`, `Flashlights`, `Watches`, `Multitools`, `Pens`, `Wallets`, `Bags & Slings`, `Sharpeners`, `Coffee`, `Power & Tech`, `Car & Winter` |
| `description` | One or two sentences. Do not include a price |
| `imageUrl` | An `https://m.media-amazon.com/...` image, or `""` when there is no photo |
| `amazonUrl` | A direct `https://www.amazon.com/dp/ASIN` link |
| `firstSeen` | `YYYY-MM-DD` |

`src/lib/amazon.ts` adds `tag=edcpocketdu0b-20` to every Amazon link when the page renders. Existing query parameters stay. You can paste a normal Amazon URL without the tag, or include the tag yourself — it will not be duplicated. The link is rendered with `rel="nofollow sponsored noopener noreferrer"` and `target="_blank"`.

```json
{
  "id": "B000WGD13U",
  "asin": "B000WGD13U",
  "name": "Fisher Space Pen Bullet 400B (Matte Black)",
  "category": "Pens",
  "description": "The matte black Fisher Bullet Space Pen. The classic Bullet has no clip.",
  "imageUrl": "https://m.media-amazon.com/images/I/61QfIHGnpYL._AC_SL500_.jpg",
  "amazonUrl": "https://www.amazon.com/dp/B000WGD13U",
  "firstSeen": "2026-12-03"
}
```

## Images

Product photos stay on Amazon's CDN. The card hotlinks `imageUrl` and does not download or re-host the file. Each photo uses `loading="lazy"` and `referrerpolicy="no-referrer"`.

When `imageUrl` is empty, or the photo fails to load, the card shows the same neutral tile with the product name. Four current products have no Amazon image: Kershaw Bel Air Black, Spyderco Native 5 50th Anniversary, CRKT Provoke, and NOCO Boost GB40.

## Run locally

```bash
npm install
npm run dev:api
npm run dev
```

`npm run dev` is the storefront at http://localhost:5173. In dev it proxies `/api` to the account service on port 3000 (`npm run dev:api`). The local database is Postgres-compatible files in `.data/pglite`. Sign in with an email and a password of at least 10 characters. The first visit creates the account. The password is stored only as a scrypt hash. Pocket stats on that local service open with the code `dev`.

Catalog check and static build:

```bash
npm run check
npm run build:pages
npm run preview
```

`npm run build:pages` checks the catalog, typechecks, and writes `dist/`. `npm run build` does that same static build, unless it is running inside a Grok Build or Vercel publish (those set a hosting signal and build the account service instead). GitHub Actions always runs `npm run build:pages`, so a catalog commit cannot be turned into an account-service deploy by accident.

## Account service

The hosted app is the Next.js routes under `app/api`. `cursor-app.json` asks Grok Build for Postgres. `migrations/0001_accounts.sql` creates users, sessions, favorites, alert signups, and click counts. A session is a random token stored only as a hash. Passwords are stored only as scrypt hashes.

`npm run build:hosted` builds that app and applies migrations when `DATABASE_URL` is set. `npm start` runs it. Publish it as a **public** app. A private app sits behind Grok Build sign-in, and the GitHub Pages storefront cannot call it.

`migrations/0002_password.sql` adds `password_hash`. A session is issued only when the password matches that hash. Sign-out deletes the session for the presented token. Alert signup stores an email and returns `{ "ok": true }`. It does not list other people's emails.

After it has a URL, set the GitHub Actions variable `VITE_API_BASE` to that origin (no trailing slash) and rerun the Pages workflow. Until that variable is set, the production storefront does not show sign-in, hearts, My gear, the alert box, or Pocket stats.

Pocket stats on the hosted app stay closed until the Apps dashboard has a secret named `STATS_CODE`. The local code `dev` is not accepted in production, and it is not accepted when `DATABASE_URL` is set.

## Deploy

The public site is the contents of `dist/` after `npm run build:pages`. A local build uses base `/`. Set `VITE_BASE_PATH` when the site is served from a subpath.

**GitHub Pages:** this repo deploys from `.github/workflows/pages.yml` on every push to `main`. The workflow runs `npm run build:pages` and publishes `dist` with `actions/configure-pages`, `actions/upload-pages-artifact`, and `actions/deploy-pages`. That is the same catalog deploy as before: edit `src/data/products.json`, commit to `main`, and the gear list updates. The live site is [https://edcpocketdumpdaily.github.io/](https://edcpocketdumpdaily.github.io/). `configure-pages` supplies `VITE_BASE_PATH`. An org site gets an empty base path, which the app treats as `/`. A project site such as `/edc-pocket-dump` keeps that subpath. Product photos are absolute Amazon CDN URLs, so they do not use the base path. The workflow also passes `vars.VITE_API_BASE` into the build. Leave that variable empty and the production page stays the catalog only.

**Cloudflare Pages:** build command `npm run build:pages`, output directory `dist`.

**Static host on Vercel:** build command `npm run build:pages`, output directory `dist`. Do not use the repo's `vercel-build` script for the storefront. That script builds the account service.

## Disclosure

The footer and the note under the header both use this sentence, from `src/lib/site.ts`:

> As an Amazon Associate I earn from qualifying purchases.
