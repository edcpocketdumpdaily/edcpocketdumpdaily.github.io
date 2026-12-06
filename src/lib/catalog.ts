import productsJson from "../data/products.json" with { type: "json" };
import { isAmazonHost } from "./amazon.ts";

export const CATEGORIES = [
  "Knives",
  "Flashlights",
  "Multitools",
  "Pens",
  "Watches",
  "Wallets & Bags",
] as const;

export type Category = (typeof CATEGORIES)[number];

export type CategoryFilter = Category | "All";

export type Product = {
  id: string;
  name: string;
  category: Category;
  description: string;
  image: string;
  amazonUrl: string;
  featured: boolean;
  addedDate: string;
};

export type Catalog =
  | { ok: true; products: Product[] }
  | { ok: false; error: string };

const CATEGORY_SET = new Set<string>(CATEGORIES);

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

function amazonProblem(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return "needs a valid Amazon URL";
  }
  if (url.protocol !== "https:") return "needs an https Amazon URL";
  if (!isAmazonHost(url.hostname)) return "needs an Amazon URL";
  return null;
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
    const name = row.name;
    const category = row.category;
    const description = row.description;
    const image = row.image;
    const amazonUrl = row.amazonUrl;
    const featured = row.featured;
    const addedDate = row.addedDate;

    if (typeof id !== "string" || id.trim() === "") {
      return { ok: false, error: `${label} is missing an id.` };
    }
    if (seen.has(id)) {
      return { ok: false, error: `Duplicate id "${id}" in products.json.` };
    }
    seen.add(id);

    if (typeof name !== "string" || name.trim() === "") {
      return { ok: false, error: `"${id}" is missing a name.` };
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
    if (typeof image !== "string") {
      return { ok: false, error: `"${id}" needs an image path, or an empty string.` };
    }
    if (typeof amazonUrl !== "string" || amazonUrl.trim() === "") {
      return { ok: false, error: `"${id}" is missing an amazonUrl.` };
    }
    const linkProblem = amazonProblem(amazonUrl);
    if (linkProblem) {
      return { ok: false, error: `"${id}" ${linkProblem}.` };
    }
    if (typeof featured !== "boolean") {
      return { ok: false, error: `"${id}" needs featured set to true or false.` };
    }
    if (typeof addedDate !== "string" || !isValidDate(addedDate)) {
      return { ok: false, error: `"${id}" needs addedDate as YYYY-MM-DD.` };
    }

    products.push({
      id,
      name,
      category: category as Category,
      description,
      image,
      amazonUrl,
      featured,
      addedDate,
    });
  }

  products.sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return b.addedDate.localeCompare(a.addedDate);
  });

  return { ok: true, products };
}

export const catalog = loadCatalog(productsJson);
