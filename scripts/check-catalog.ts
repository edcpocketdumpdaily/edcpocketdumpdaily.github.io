import { readFileSync } from "node:fs";
import {
  AMAZON_ASSOCIATE_TAG,
  AMAZON_LINK_REL,
  withAmazonAssociateTag,
} from "../src/lib/amazon.ts";
import { site } from "../src/lib/site.ts";

const REQUIRED_DISCLOSURE =
  "As an Amazon Associate I earn from qualifying purchases.";
const REQUIRED_REL = "nofollow sponsored noopener noreferrer";

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

function assert(condition: boolean, message: string) {
  if (!condition) fail(message);
}

assert(site.disclosure === REQUIRED_DISCLOSURE, "Disclosure sentence drifted.");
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
const products: unknown = JSON.parse(raw);
assert(Array.isArray(products), "products.json must be an array.");
assert(products.length > 0, "products.json needs at least one starter item.");

const fields = [
  "id",
  "name",
  "category",
  "description",
  "image",
  "amazonUrl",
  "featured",
  "addedDate",
] as const;

for (const product of products) {
  assert(
    typeof product === "object" && product !== null,
    "Every product must be an object.",
  );
  const record = product as Record<string, unknown>;
  const id = typeof record.id === "string" ? record.id : "unknown item";
  for (const field of fields) {
    assert(field in record, `"${id}" is missing ${field}.`);
  }
  assert(typeof record.amazonUrl === "string", `"${id}" amazonUrl must be a string.`);
  const href = withAmazonAssociateTag(record.amazonUrl);
  const url = new URL(href);
  assert(
    url.searchParams.get("tag") === AMAZON_ASSOCIATE_TAG,
    `"${id}" did not receive tag=${AMAZON_ASSOCIATE_TAG}.`,
  );
  const original = new URL(record.amazonUrl);
  for (const [key, value] of original.searchParams.entries()) {
    if (key === "tag") continue;
    assert(
      url.searchParams.get(key) === value,
      `"${id}" lost query param ${key}.`,
    );
  }
}

console.log(
  `Checked ${products.length} products. Every Amazon link carries tag=${AMAZON_ASSOCIATE_TAG}.`,
);
