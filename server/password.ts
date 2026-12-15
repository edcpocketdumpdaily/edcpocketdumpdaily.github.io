import { randomBytes, scrypt as scryptCb, timingSafeEqual, type ScryptOptions } from "node:crypto";

function scryptAsync(
  password: string,
  salt: Buffer,
  keylen: number,
  options: ScryptOptions,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCb(password, salt, keylen, options, (error, derived) => {
      if (error) reject(error);
      else resolve(derived);
    });
  });
}
const KEYLEN = 32;
const SCRYPT: ScryptOptions = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const DUMMY_SALT = randomBytes(16);
const DUMMY_HASH = randomBytes(KEYLEN);

type ParsedHash = { salt: Buffer; hash: Buffer; params: ScryptOptions };

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = (await scryptAsync(password, salt, KEYLEN, SCRYPT)) as Buffer;
  return encode(salt, hash);
}

export async function verifyPassword(password: string, stored: string | null): Promise<boolean> {
  const parsed = parseHash(stored);
  const salt = parsed?.salt ?? DUMMY_SALT;
  const expected = parsed?.hash ?? DUMMY_HASH;
  const params = parsed?.params ?? SCRYPT;
  const actual = (await scryptAsync(password, salt, expected.length, params)) as Buffer;
  if (actual.length !== expected.length) return false;
  const match = timingSafeEqual(actual, expected);
  return parsed !== null && match;
}

function encode(salt: Buffer, hash: Buffer): string {
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt.toString("base64url")}$${hash.toString("base64url")}`;
}

function parseHash(stored: string | null): ParsedHash | null {
  if (!stored) return null;
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return null;
  const N = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  if (N !== SCRYPT.N || r !== SCRYPT.r || p !== SCRYPT.p) return null;
  const salt = Buffer.from(parts[4] ?? "", "base64url");
  const hash = Buffer.from(parts[5] ?? "", "base64url");
  if (salt.length !== 16 || hash.length !== KEYLEN) return null;
  return { salt, hash, params: SCRYPT };
}
