import productsJson from "../data/products.json" with { type: "json" };
import { isAmazonHost } from "./amazon.ts";

export const CATEGORIES = [
  "Knives",
  "Flashlights",
  "Watches",
  "Multitools",
  "Pens",
  "Wallets",
  "Bags & Slings",
  "Sharpeners",
  "Coffee",
  "Power & Tech",
  "Car & Winter",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type CategoryFilter = Category | "All";

export type Product = {
  id: string;
  asin: string;
  name: string;
  category: Category;
  description: string;
  imageUrl: string;
  amazonUrl: string;
  firstSeen: string;
};

export type Catalog =
  | { ok: true; products: Product[] }
  | { ok: false; error: string };

const CATEGORY_SET = new Set<string>(CATEGORIES);
const ASIN_PATTERN = /^[A-Z0-9]{10}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map((part) => Number(part));
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function amazonProblem(raw: string, asin: string): string | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return "needs a valid Amazon URL";
  }
  if (url.protocol !== "https:") return "needs an https Amazon URL";
  if (!isAmazonHost(url.hostname)) return "needs an Amazon URL";
  if (url.pathname !== `/dp/${asin}`) {
    return "needs a direct /dp/ link for its ASIN";
  }
  return null;
}

function imageProblem(raw: string): string | null {
  if (raw === "") return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return "needs an Amazon image URL, or an empty imageUrl";
  }
  if (url.protocol !== "https:" || url.hostname !== "m.media-amazon.com") {
    return "needs an https://m.media-amazon.com image, or an empty imageUrl";
  }
  return null;
}

export function categoriesInUse(products: Product[]): Category[] {
  const present = new Set(products.map((product) => product.category));
  return CATEGORIES.filter((category) => present.has(category));
}

export function loadCatalog(input: unknown): Catalog {
  if (!Array.isArray(input)) {
    return { ok: false, error: "products.json needs to be a list of gear." };
  }

  const products: Product[] = [];
  const seen = new Set<string>();

  for (let index = 0; index < input.length; index += 1) {
    const row = input[index];
    const label = `Item ${index + 1}`;
    if (!isRecord(row)) {
      return { ok: false, error: `${label} in products.json is not an object.` };
    }

    const id = row.id;
    const asin = row.asin;
    const name = row.name;
    const category = row.category;
    const description = row.description;
    const imageUrl = row.imageUrl;
    const amazonUrl = row.amazonUrl;
    const firstSeen = row.firstSeen;

    if ("price" in row) {
      return {
        ok: false,
        error: `${label} includes a price. Leave prices on Amazon.`,
      };
    }
    if (typeof asin !== "string" || !ASIN_PATTERN.test(asin)) {
      return { ok: false, error: `${label} needs a 10-character ASIN.` };
    }
    if (typeof id !== "string" || id !== asin) {
      return { ok: false, error: `"${asin}" needs an id that matches its ASIN.` };
    }
    if (seen.has(id)) {
      return { ok: false, error: `Duplicate id "${id}" in products.json.` };
    }
    seen.add(id);

    if (typeof name !== "string" || name.trim() === "") {
      return { ok: false, error: `"${id}" is missing a name.` };
    }
    if (name.includes("$")) {
      return { ok: false, error: `"${id}" includes a price in its name.` };
    }
    if (typeof category !== "string" || !CATEGORY_SET.has(category)) {
      return {
        ok: false,
        error: `"${id}" has a category that is not one of: ${CATEGORIES.join(", ")}.`,
      };
    }
    if (typeof description !== "string" || description.trim() === "") {
      return { ok: false, error: `"${id}" is missing a description.` };
    }
    if (description.includes("$")) {
      return { ok: false, error: `"${id}" includes a price in its description.` };
    }
    if (typeof imageUrl !== "string") {
      return { ok: false, error: `"${id}" needs an imageUrl, or an empty string.` };
    }
    const photoProblem = imageProblem(imageUrl);
    if (photoProblem) {
      return { ok: false, error: `"${id}" ${photoProblem}.` };
    }
    if (typeof amazonUrl !== "string" || amazonUrl.trim() === "") {
      return { ok: false, error: `"${id}" is missing an amazonUrl.` };
    }
    const linkProblem = amazonProblem(amazonUrl, asin);
    if (linkProblem) {
      return { ok: false, error: `"${id}" ${linkProblem}.` };
    }
    if (typeof firstSeen !== "string" || !isValidDate(firstSeen)) {
      return { ok: false, error: `"${id}" needs firstSeen as YYYY-MM-DD.` };
    }

    products.push({
      id,
      asin,
      name,
      category: category as Category,
      description,
      imageUrl,
      amazonUrl,
      firstSeen,
    });
  }

  products.sort((a, b) => {
    const byDate = b.firstSeen.localeCompare(a.firstSeen);
    if (byDate !== 0) return byDate;
    return a.name.localeCompare(b.name, "en");
  });

  return { ok: true, products };
}

export const catalog = loadCatalog(productsJson);
