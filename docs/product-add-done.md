# Product add: definition of done

An add is done only when **all** of the following pass.

1. The ASIN (and `id`) is not already in `src/data/products.json`.
2. The ASIN is not on the skip list in `data/skip-list.json`. A skip-list name match (case-insensitive) also blocks the add.
3. `amazonUrl` is exactly `https://www.amazon.com/dp/<ASIN>?tag=edcpocketdu0b-20`.
4. Every required field is non-empty: `id`, `asin`, `name`, `category`, `description`, `imageUrl`, `amazonUrl`, `firstSeen`. The only exception is the four legacy name-tile ASINs already in the catalog (`B015TKUPIC`, `B07HYWFGN8`, `B0HK3QJBMQ`, `B0D5MK3D98`), which may keep an empty `imageUrl`. Every new add still needs a valid https `imageUrl`.
5. `imageUrl` returns HTTP 200. Skip this check only for those four legacy empty name-tile entries.
6. `npm run validate`, `npm run check`, and `npm run build` pass.
7. The GitHub Pages deploy succeeds.
8. The live `index-*.js` bundle on https://edcpocketdumpdaily.github.io/ contains the ASIN and the tag `edcpocketdu0b-20`.

## Retry exit rule

If a deploy or check fails the same way twice, stop and report the failure. Do not retry again.
