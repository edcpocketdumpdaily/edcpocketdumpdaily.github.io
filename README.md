# EDC Pocket Dump Daily

Static storefront for the TikTok channel [@edcpocketdumpdaily](https://www.tiktok.com/@edcpocketdumpdaily). Viewers open a pocket knife, flashlight, multitool, pen, watch, wallet, or bag from a video and jump to Amazon.

Every Amazon link is tagged with the Associates ID `edcpocketdu0b-20` and opens in a new tab. The page is a static build with no backend.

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
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

`npm run build` checks the catalog, typechecks, and writes `dist/`.

## Deploy

The site is the contents of `dist/` after `npm run build`. No server, database, or environment variables. A local build uses base `/`. Set `VITE_BASE_PATH` when the site is served from a subpath.

**GitHub Pages:** this repo deploys from `.github/workflows/pages.yml` on every push to `main`. The workflow builds with npm and publishes `dist` with `actions/configure-pages`, `actions/upload-pages-artifact`, and `actions/deploy-pages`. Pages is configured for GitHub Actions. The live site is [https://sourdough-notebook.github.io/edc-pocket-dump/](https://sourdough-notebook.github.io/edc-pocket-dump/). `configure-pages` supplies `VITE_BASE_PATH` (`/edc-pocket-dump` for that project URL) so the app's own files load from that subpath. Product photos are absolute Amazon CDN URLs, so they do not use the base path. `npm run dev` and a local `npm run build` do not set that variable, so they keep serving the app from `/`.

**Cloudflare Pages:** build command `npm run build`, output directory `dist`.

**Vercel:** framework preset Vite, build command `npm run build`, output directory `dist`.

## Disclosure

The footer and the note under the header both use this sentence, from `src/lib/site.ts`:

> As an Amazon Associate I earn from qualifying purchases.
