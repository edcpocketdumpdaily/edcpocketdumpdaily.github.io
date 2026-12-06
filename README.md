# EDC Pocket Dump Daily

Static storefront for the TikTok channel [@edcpocketdumpdaily](https://www.tiktok.com/@edcpocketdumpdaily). Viewers open a pocket knife, flashlight, multitool, pen, watch, wallet, or bag from a video and jump to Amazon.

Every Amazon link is tagged with the Associates ID `edcpocketdu0b-20` and opens in a new tab. The page is a static build with no backend.

## Starter examples

The four items in `src/data/products.json` are examples so the page is not empty. Replace them with the gear from actual videos. Each one links to an Amazon **search** (not a product page) so the link does not 404:

- Olight ArkTac Ultra Flashlight
- NEXTORCH TA70 Tactical Flashlight
- NEXTORCH Pioneer MT20 Multitool
- Everyday Pocket Knife (a stand-in folder)

## Add or update a product

Edit `src/data/products.json`. One object per piece of gear:

| Field | What to put |
| --- | --- |
| `id` | Short unique slug, like `olight-arktac-ultra` |
| `name` | Name viewers saw in the video |
| `category` | One of `Knives`, `Flashlights`, `Multitools`, `Pens`, `Watches`, `Wallets & Bags` |
| `description` | One or two sentences |
| `image` | Path under `public/`, like `gear/my-knife.webp` (no leading slash). Use `""` for the built-in category placeholder |
| `amazonUrl` | Any `https://www.amazon.com/...` link. A direct product URL is best. A search URL is fine |
| `featured` | `true` shows a "Featured in video" label, `false` hides it |
| `addedDate` | `YYYY-MM-DD` |

Featured pieces are listed first, then newer `addedDate`s.

`src/lib/amazon.ts` adds `tag=edcpocketdu0b-20` to every Amazon link when the page renders. Existing query parameters stay. You can paste a normal Amazon URL without the tag, or include the tag yourself — it will not be duplicated. The link is rendered with `rel="nofollow sponsored noopener noreferrer"` and `target="_blank"`.

```json
{
  "id": "brass-pocket-pen",
  "name": "Brass Pocket Pen",
  "category": "Pens",
  "description": "A short brass pen that lives next to the knife.",
  "image": "gear/brass-pocket-pen.webp",
  "amazonUrl": "https://www.amazon.com/dp/YOURASIN",
  "featured": true,
  "addedDate": "2026-12-02"
}
```

## Images

Put files in `public/gear/` and point `image` at them, for example `gear/brass-pocket-pen.webp`. Leave off the leading slash so the path stays relative to the site base. JPG, PNG, WEBP, and SVG all work. If the file is missing, the card shows a category placeholder instead of a broken image.

Use a photo you took, or a brand press photo you have permission to host. Do not download Amazon product photos, and do not paste an Amazon image URL. Amazon Associates rules do not allow those.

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

**GitHub Pages:** this repo deploys from `.github/workflows/pages.yml` on every push to `main`. The workflow builds with npm and publishes `dist` with `actions/configure-pages`, `actions/upload-pages-artifact`, and `actions/deploy-pages`. Pages is configured for GitHub Actions. The live site is [https://sourdough-notebook.github.io/edc-pocket-dump/](https://sourdough-notebook.github.io/edc-pocket-dump/). `configure-pages` supplies `VITE_BASE_PATH` (`/edc-pocket-dump` for that project URL), and gear images are resolved from that base. `npm run dev` and a local `npm run build` do not set that variable, so they keep serving from `/`.

**Cloudflare Pages:** build command `npm run build`, output directory `dist`.

**Vercel:** framework preset Vite, build command `npm run build`, output directory `dist`.

## Disclosure

The footer and the note under the header both use this sentence, from `src/lib/site.ts`:

> As an Amazon Associate I earn from qualifying purchases.
