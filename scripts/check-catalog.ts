import { readFileSync } from "node:fs";
import {
  AMAZON_ASSOCIATE_TAG,
  AMAZON_LINK_REL,
  withAmazonAssociateTag,
} from "../src/lib/amazon.ts";
import {
  CATEGORIES,
  categoriesInUse,
  catalog,
  type Category,
} from "../src/lib/catalog.ts";
import { siteBase } from "../src/lib/base-path.ts";
import { site } from "../src/lib/site.ts";

const REQUIRED_DISCLOSURE =
  "As an Amazon Associate I earn from qualifying purchases.";
const REQUIRED_REL = "nofollow sponsored noopener noreferrer";

const EXPECTED_COUNTS: Record<Category, number> = {
  Knives: 40,
  Flashlights: 26,
  Watches: 16,
  Multitools: 27,
  Pens: 17,
  Wallets: 11,
  "Bags & Slings": 12,
  Sharpeners: 4,
  Coffee: 20,
  "Power & Tech": 20,
  "Car & Winter": 15,
};

const MISSING_PHOTOS = new Set([
  "Kershaw Bel Air Black",
  "Spyderco Native 5 50th Anniversary",
  "CRKT Provoke",
  "NOCO Boost GB40 1000A jump starter",
]);

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

function assert(condition: boolean, message: string) {
  if (!condition) fail(message);
}

assert(site.disclosure === REQUIRED_DISCLOSURE, "Disclosure sentence drifted.");
assert(
  site.tiktokUrl === "https://www.tiktok.com/@edcpocketdumpdaily",
  "TikTok URL drifted.",
);
assert(
  site.youtubeUrl === "https://www.youtube.com/@EDCPocketDumpDaily",
  "YouTube URL drifted.",
);
assert(
  site.instagramUrl === "https://www.instagram.com/edcpocketdumpdaily",
  "Instagram URL drifted.",
);
assert(siteBase(undefined) === "/", "Unset VITE_BASE_PATH should fall back to /.");
assert(siteBase("") === "/", "Empty VITE_BASE_PATH should fall back to /.");
assert(siteBase("   ") === "/", "Blank VITE_BASE_PATH should fall back to /.");
assert(siteBase("/") === "/", "Root VITE_BASE_PATH should stay /.");
assert(
  siteBase("/edc-pocket-dump") === "/edc-pocket-dump/",
  "A project subpath should keep a leading and trailing slash.",
);
assert(
  siteBase("edc-pocket-dump/") === "/edc-pocket-dump/",
  "A subpath missing its leading slash should gain one.",
);
assert(
  AMAZON_LINK_REL === REQUIRED_REL,
  "Amazon link rel drifted from the required value.",
);
assert(
  AMAZON_ASSOCIATE_TAG === "edcpocketdu0b-20",
  "Amazon Associates tag drifted.",
);

const preserved = new URL(
  withAmazonAssociateTag("https://www.amazon.com/s?k=pen&ref=sr_pg_1"),
);
assert(preserved.searchParams.get("k") === "pen", "Helper dropped the k param.");
assert(
  preserved.searchParams.get("ref") === "sr_pg_1",
  "Helper dropped an existing query param.",
);
assert(
  preserved.searchParams.get("tag") === AMAZON_ASSOCIATE_TAG,
  "Helper did not add the Associates tag.",
);
assert(
  preserved.searchParams.getAll("tag").length === 1,
  "Helper duplicated the tag.",
);

const replaced = new URL(
  withAmazonAssociateTag("https://www.amazon.com/dp/B000TEST?tag=other-20&th=1"),
);
assert(
  replaced.searchParams.get("tag") === AMAZON_ASSOCIATE_TAG,
  "Helper did not replace a different tag.",
);
assert(replaced.searchParams.get("th") === "1", "Helper dropped the th param.");
assert(replaced.pathname === "/dp/B000TEST", "Helper changed the product path.");

const untouched = withAmazonAssociateTag("https://example.com/a?k=1");
assert(
  untouched === "https://example.com/a?k=1",
  "Helper modified a non-Amazon URL.",
);

const raw = readFileSync(
  new URL("../src/data/products.json", import.meta.url),
  "utf8",
);
const parsed: unknown = JSON.parse(raw);
assert(Array.isArray(parsed), "products.json must be an array.");
for (const row of parsed) {
  assert(typeof row === "object" && row !== null, "Every product must be an object.");
  assert(!("price" in row), "products.json must not store a price.");
}

if (!catalog.ok) fail(catalog.error);
const products = catalog.products;
assert(products.length === 208, `Expected 208 products, found ${products.length}.`);

const counts = new Map<Category, number>();
for (const category of CATEGORIES) counts.set(category, 0);

for (const product of products) {
  counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
  const href = withAmazonAssociateTag(product.amazonUrl);
  const url = new URL(href);
  assert(
    url.searchParams.get("tag") === AMAZON_ASSOCIATE_TAG,
    `"${product.id}" did not receive tag=${AMAZON_ASSOCIATE_TAG}.`,
  );
  assert(
    url.searchParams.getAll("tag").length === 1,
    `"${product.id}" has more than one tag.`,
  );
  assert(
    url.pathname === `/dp/${product.asin}`,
    `"${product.id}" is not a direct /dp/${product.asin} link.`,
  );
  const missing = MISSING_PHOTOS.has(product.name);
  assert(
    missing === (product.imageUrl === ""),
    `"${product.name}" has the wrong imageUrl.`,
  );
  if (product.imageUrl !== "") {
    const image = new URL(product.imageUrl);
    assert(
      image.protocol === "https:" && image.hostname === "m.media-amazon.com",
      `"${product.name}" does not hotlink m.media-amazon.com.`,
    );
  }
}

for (const category of CATEGORIES) {
  assert(
    counts.get(category) === EXPECTED_COUNTS[category],
    `${category} count is ${counts.get(category)}, expected ${EXPECTED_COUNTS[category]}.`,
  );
}

assert(
  categoriesInUse(products).join("|") === CATEGORIES.join("|"),
  "Category filters should follow the shop order.",
);
const withoutPens = products.filter((product) => product.category !== "Pens");
assert(
  !categoriesInUse(withoutPens).includes("Pens"),
  "An empty category should be hidden.",
);

for (let index = 1; index < products.length; index += 1) {
  const previous = products[index - 1];
  const current = products[index];
  if (!previous || !current) continue;
  const byDate = previous.firstSeen.localeCompare(current.firstSeen);
  const byName = previous.name.localeCompare(current.name, "en");
  assert(
    byDate > 0 || (byDate === 0 && byName <= 0),
    "Products are not sorted newest firstSeen first.",
  );
}

const withPhotos = products.filter((product) => product.imageUrl !== "").length;
console.log(
  `Checked ${products.length} products. ${withPhotos} hotlink an Amazon image, ${products.length - withPhotos} use the name tile. Every Amazon link carries tag=${AMAZON_ASSOCIATE_TAG}.`,
);
