import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const AMAZON_ASSOCIATE_TAG = "edcpocketdu0b-20";
const DEFAULT_CATALOG_PATH = "src/data/products.json";
const SKIP_LIST_PATH = "data/skip-list.json";
const REQUIRED_KEYS = [
  "id",
  "asin",
  "name",
  "category",
  "description",
  "imageUrl",
  "amazonUrl",
  "firstSeen",
] as const;
const ALLOWED_CATEGORIES = [
  "Bags & Slings",
  "Car & Winter",
  "Coffee",
  "Flashlights",
  "Knives",
  "Multitools",
  "Pens",
  "Power & Tech",
  "Sharpeners",
  "Wallets",
  "Watches",
] as const;
const ASIN_PATTERN = /^[A-Z0-9]{10}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const ALLOWED_CATEGORY_SET = new Set<string>(ALLOWED_CATEGORIES);
const REQUIRED_KEY_SET = new Set<string>(REQUIRED_KEYS);
// These four catalog cards intentionally use the name tile. New adds still need a photo.
const LEGACY_NAME_TILE_ASINS = new Set([
  "B015TKUPIC",
  "B07HYWFGN8",
  "B0HK3QJBMQ",
  "B0D5MK3D98",
]);

type SkipEntry = {
  name: string;
  asin: string | null;
  reason: string;
  addedOn: string;
};

function usage(): never {
  console.error(
    "Usage: npm run validate -- [catalog-path] [--check-images]\n" +
      `Default catalog path: ${DEFAULT_CATALOG_PATH}`,
  );
  process.exit(1);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

function isValidDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;
  const [year, month, day] = value.split("-").map((part) => Number(part));
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function isHttpsUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname !== "";
  } catch {
    return false;
  }
}

function expectedAmazonUrl(asin: string): string {
  return `https://www.amazon.com/dp/${asin}?tag=${AMAZON_ASSOCIATE_TAG}`;
}

function parseArgs(argv: string[]): { catalogPath: string; checkImages: boolean } {
  let catalogPath = DEFAULT_CATALOG_PATH;
  let checkImages = false;
  let sawPath = false;

  for (const arg of argv) {
    if (arg === "--check-images") {
      checkImages = true;
      continue;
    }
    if (arg === "--help" || arg === "-h") usage();
    if (arg.startsWith("-")) {
      console.error(`Unknown flag: ${arg}`);
      usage();
    }
    if (sawPath) {
      console.error(`Unexpected extra argument: ${arg}`);
      usage();
    }
    catalogPath = arg;
    sawPath = true;
  }

  return { catalogPath, checkImages };
}

function loadJson(path: string, label: string): unknown {
  let raw: string;
  try {
    raw = readFileSync(path, "utf8");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Could not read ${label} at ${path}: ${message}`);
    process.exit(1);
  }

  try {
    return JSON.parse(raw) as unknown;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`${label} at ${path} is not valid JSON: ${message}`);
    process.exit(1);
  }
}

function loadSkipList(path: string): SkipEntry[] {
  const parsed = loadJson(path, "skip list");
  if (!Array.isArray(parsed)) {
    console.error(`${path} must be an array of skip-list entries.`);
    process.exit(1);
  }

  const entries: SkipEntry[] = [];
  for (let index = 0; index < parsed.length; index += 1) {
    const row = parsed[index];
    const label = `Skip-list entry ${index + 1}`;
    if (!isRecord(row)) {
      console.error(`${label} is not an object.`);
      process.exit(1);
    }
    if (!isNonEmptyString(row.name)) {
      console.error(`${label} needs a non-empty name.`);
      process.exit(1);
    }
    if (!(row.asin === null || isNonEmptyString(row.asin))) {
      console.error(`${label} ("${row.name}") needs asin as a string or null.`);
      process.exit(1);
    }
    if (!isNonEmptyString(row.reason)) {
      console.error(`${label} ("${row.name}") needs a non-empty reason.`);
      process.exit(1);
    }
    if (!isNonEmptyString(row.addedOn) || !isValidDate(row.addedOn)) {
      console.error(`${label} ("${row.name}") needs addedOn as YYYY-MM-DD.`);
      process.exit(1);
    }
    entries.push({
      name: row.name,
      asin: row.asin,
      reason: row.reason,
      addedOn: row.addedOn,
    });
  }
  return entries;
}

async function imageStatus(imageUrl: string): Promise<number | string> {
  const headers = { "user-agent": "edc-pocket-dump-daily-catalog-validator" };
  try {
    const head = await fetch(imageUrl, {
      method: "HEAD",
      redirect: "follow",
      headers,
    });
    if (head.status === 200) return 200;
    const get = await fetch(imageUrl, {
      method: "GET",
      redirect: "follow",
      headers,
    });
    return get.status;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

async function main(): Promise<void> {
  const { catalogPath, checkImages } = parseArgs(process.argv.slice(2));
  const resolvedCatalogPath = resolve(catalogPath);
  const resolvedSkipListPath = resolve(SKIP_LIST_PATH);
  const errors: string[] = [];

  const catalogJson = loadJson(resolvedCatalogPath, "catalog");
  if (!Array.isArray(catalogJson)) {
    console.error(`${catalogPath} must be an array of products.`);
    process.exit(1);
  }

  const skipList = loadSkipList(resolvedSkipListPath);
  const skipByAsin = new Map<string, SkipEntry>();
  const skipByName = new Map<string, SkipEntry>();
  for (const entry of skipList) {
    skipByName.set(entry.name.trim().toLowerCase(), entry);
    if (entry.asin !== null) skipByAsin.set(entry.asin, entry);
  }

  const seenAsins = new Map<string, number>();
  const seenIds = new Map<string, number>();
  const imageChecks: Array<{ label: string; imageUrl: string }> = [];

  for (let index = 0; index < catalogJson.length; index += 1) {
    const row = catalogJson[index];
    const position = `entry ${index + 1}`;
    if (!isRecord(row)) {
      errors.push(`${position} is not an object.`);
      continue;
    }

    const keys = Object.keys(row);
    const extraKeys = keys.filter((key) => !REQUIRED_KEY_SET.has(key));
    const missingKeys = REQUIRED_KEYS.filter((key) => !(key in row));
    const id = typeof row.id === "string" ? row.id : "";
    const asin = typeof row.asin === "string" ? row.asin : "";
    const name = typeof row.name === "string" ? row.name : "";
    const label = id || asin || name || position;

    if (extraKeys.length > 0) {
      errors.push(
        `"${label}" has unexpected keys: ${extraKeys.join(", ")}. Allowed keys: ${REQUIRED_KEYS.join(", ")}.`,
      );
    }
    if (missingKeys.length > 0) {
      errors.push(`"${label}" is missing required fields: ${missingKeys.join(", ")}.`);
    }

    for (const key of REQUIRED_KEYS) {
      if (!(key in row)) continue;
      if (!isNonEmptyString(row[key])) {
        const legacyEmptyImage =
          key === "imageUrl" &&
          row[key] === "" &&
          isNonEmptyString(row.asin) &&
          LEGACY_NAME_TILE_ASINS.has(row.asin);
        if (!legacyEmptyImage) {
          errors.push(`"${label}" has an empty or non-string ${key}.`);
        }
      }
    }

    if (isNonEmptyString(row.asin)) {
      if (!ASIN_PATTERN.test(row.asin)) {
        errors.push(
          `"${label}" has asin "${row.asin}", which does not match ^[A-Z0-9]{10}$.`,
        );
      }
      const previous = seenAsins.get(row.asin);
      if (previous !== undefined) {
        errors.push(
          `Duplicate asin "${row.asin}" at entries ${previous} and ${index + 1}.`,
        );
      } else {
        seenAsins.set(row.asin, index + 1);
      }
    }

    if (isNonEmptyString(row.id)) {
      const previous = seenIds.get(row.id);
      if (previous !== undefined) {
        errors.push(
          `Duplicate id "${row.id}" at entries ${previous} and ${index + 1}.`,
        );
      } else {
        seenIds.set(row.id, index + 1);
      }
    }

    if (isNonEmptyString(row.id) && isNonEmptyString(row.asin) && row.id !== row.asin) {
      errors.push(`"${label}" has id "${row.id}" that does not match asin "${row.asin}".`);
    }

    if (isNonEmptyString(row.category) && !ALLOWED_CATEGORY_SET.has(row.category)) {
      errors.push(
        `"${label}" has category "${row.category}", which is not one of: ${ALLOWED_CATEGORIES.join(", ")}.`,
      );
    }

    if (isNonEmptyString(row.amazonUrl) && isNonEmptyString(row.asin)) {
      const expected = expectedAmazonUrl(row.asin);
      if (row.amazonUrl !== expected) {
        errors.push(
          `"${label}" has amazonUrl "${row.amazonUrl}", expected exactly "${expected}".`,
        );
      }
    } else if (isNonEmptyString(row.amazonUrl) && !isNonEmptyString(row.asin)) {
      errors.push(
        `"${label}" has amazonUrl "${row.amazonUrl}" but no valid asin to match against.`,
      );
    }

    if (isNonEmptyString(row.imageUrl) && !isHttpsUrl(row.imageUrl)) {
      errors.push(`"${label}" has imageUrl "${row.imageUrl}", which is not a valid https URL.`);
    }

    if (isNonEmptyString(row.firstSeen) && !isValidDate(row.firstSeen)) {
      errors.push(`"${label}" has firstSeen "${row.firstSeen}", which is not YYYY-MM-DD.`);
    }

    if (isNonEmptyString(row.asin)) {
      const skipped = skipByAsin.get(row.asin);
      if (skipped) {
        errors.push(
          `"${label}" uses asin "${row.asin}", which is on the skip list (${skipped.name}: ${skipped.reason}).`,
        );
      }
    }

    if (isNonEmptyString(row.name)) {
      const skipped = skipByName.get(row.name.trim().toLowerCase());
      if (skipped) {
        errors.push(
          `"${label}" matches skip-list name "${skipped.name}" (${skipped.reason}).`,
        );
      }
    }

    if (checkImages && isNonEmptyString(row.imageUrl) && isHttpsUrl(row.imageUrl)) {
      imageChecks.push({ label, imageUrl: row.imageUrl });
    }
  }

  if (checkImages) {
    for (const item of imageChecks) {
      const status = await imageStatus(item.imageUrl);
      if (status !== 200) {
        errors.push(
          `"${item.label}" imageUrl ${item.imageUrl} returned ${status}, expected HTTP 200.`,
        );
      }
    }
  }

  if (errors.length > 0) {
    console.error(`Catalog validation failed for ${catalogPath} (${errors.length} problem${errors.length === 1 ? "" : "s"}):`);
    for (const error of errors) console.error(`- ${error}`);
    process.exit(1);
  }

  const imageNote = checkImages
    ? ` Image URLs returned HTTP 200.`
    : "";
  console.log(
    `Validated ${catalogJson.length} products in ${catalogPath}. No duplicate ids or ASINs, schema and affiliate URLs look correct, and no skip-list matches.${imageNote}`,
  );
}

await main();
