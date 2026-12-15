const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ASIN = /^[A-Z0-9]{10}$/;

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length < 3 || email.length > 254 || !EMAIL.test(email)) return null;
  return email;
}

export function normalizePassword(value: unknown): string | null {
  if (typeof value !== "string") return null;
  if (value.length < 10 || value.length > 200) return null;
  return value;
}

export function normalizeAsin(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const asin = value.trim().toUpperCase();
  if (!ASIN.test(asin)) return null;
  return asin;
}
