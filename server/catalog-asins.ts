import products from "../src/data/products.json";

const ASIN = /^[A-Z0-9]{10}$/;

export const catalogAsins = new Set(
  products.flatMap((product) => {
    const asin = product.asin.trim().toUpperCase();
    return ASIN.test(asin) ? [asin] : [];
  }),
);

export function isCatalogAsin(asin: string): boolean {
  return catalogAsins.has(asin);
}
