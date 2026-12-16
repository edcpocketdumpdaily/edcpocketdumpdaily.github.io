import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const TTL_SECONDS = 60 * 60 * 12;
const LOCAL_DEV_CODE = "dev";

export function statsCode(): string | null {
  const fromEnv = process.env.STATS_CODE?.trim() ?? "";
  if (fromEnv !== "") return fromEnv;
  if (process.env.NODE_ENV === "production") return null;
  if ((process.env.DATABASE_URL?.trim() ?? "") !== "") return null;
  return LOCAL_DEV_CODE;
}

export function codeMatches(input: string): boolean {
  const expected = statsCode();
  if (!expected || input.length > 200) return false;
  return timingSafeEqual(digest(input), digest(expected));
}

export function issueStatsToken(): string | null {
  const code = statsCode();
  if (!code) return null;
  const exp = Math.floor(Date.now() / 1000) + TTL_SECONDS;
  return `${exp}.${sign(exp, code)}`;
}

export function statsTokenValid(token: string): boolean {
  const code = statsCode();
  if (!code) return false;
  const dot = token.indexOf(".");
  if (dot <= 0) return false;
  const exp = Number(token.slice(0, dot));
  const sig = token.slice(dot + 1);
  if (!Number.isFinite(exp) || exp < Date.now() / 1000 || sig === "") return false;
  const expected = sign(exp, code);
  const left = Buffer.from(sig);
  const right = Buffer.from(expected);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

function sign(exp: number, code: string): string {
  return createHmac("sha256", code).update(`edc-stats.v1.${exp}`).digest("base64url");
}

function digest(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}
