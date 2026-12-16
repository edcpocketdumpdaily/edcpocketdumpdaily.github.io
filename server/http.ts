const STATIC_ORIGINS = new Set([
  "https://edcpocketdumpdaily.github.io",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
]);

export class HttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

export function preflight(request: Request): Response {
  return withCors(request, new Response(null, { status: 204 }));
}

export function json(request: Request, body: unknown, status = 200): Response {
  return withCors(
    request,
    Response.json(body, {
      status,
      headers: { "cache-control": "no-store" },
    }),
  );
}

export function empty(request: Request, status: number): Response {
  return withCors(
    request,
    new Response(null, {
      status,
      headers: { "cache-control": "no-store" },
    }),
  );
}

const MAX_BODY_BYTES = 8_000;

export async function readJson(request: Request): Promise<unknown> {
  const declared = request.headers.get("content-length");
  if (declared !== null && (!/^\d+$/.test(declared) || Number(declared) > MAX_BODY_BYTES)) {
    throw new HttpError(413, "too_large");
  }
  const text = await readBody(request);
  if (text.length > MAX_BODY_BYTES) throw new HttpError(413, "too_large");
  if (text.trim() === "") return {};
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new HttpError(400, "invalid_json");
  }
}

async function readBody(request: Request): Promise<string> {
  const body = request.body;
  if (!body) return "";
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.byteLength === 0) continue;
      total += value.byteLength;
      if (total > MAX_BODY_BYTES) {
        await reader.cancel().catch(() => undefined);
        throw new HttpError(413, "too_large");
      }
      chunks.push(value);
    }
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(400, "invalid_json");
  }
  if (chunks.length === 0) return "";
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

export function clientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for") ?? "";
  const hops = forwarded
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part !== "");
  for (let index = hops.length - 1; index >= 0; index -= 1) {
    const ip = normalizeIp(hops[index] ?? "");
    if (ip) return ip;
  }
  const real = normalizeIp(request.headers.get("x-real-ip") ?? "");
  return real ?? "unknown";
}

function normalizeIp(value: string): string | null {
  const ip = value.trim().replace(/^\[|\]$/g, "");
  if (ip.length === 0 || ip.length > 64 || !isIp(ip)) return null;
  return ip;
}

function isIp(value: string): boolean {
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(value)) {
    return value.split(".").every((part) => Number(part) <= 255);
  }
  return value.includes(":") && /^[0-9a-f:]+$/i.test(value);
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function bearer(request: Request): string | null {
  const value = request.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(\S+)$/i.exec(value);
  if (!match?.[1] || match[1].length > 500) return null;
  return match[1];
}

export function allowHit(
  bucket: Map<string, { n: number; reset: number }>,
  key: string,
  limit: number,
  windowMs = 60_000,
): boolean {
  const now = Date.now();
  const row = bucket.get(key);
  if (!row || row.reset < now) {
    if (bucket.size > 5_000) {
      for (const [name, item] of bucket) {
        if (item.reset < now) bucket.delete(name);
      }
    }
    bucket.set(key, { n: 1, reset: now + windowMs });
    return true;
  }
  row.n += 1;
  return row.n <= limit;
}

export function route(
  handler: (request: Request) => Promise<Response>,
): (request: Request) => Promise<Response> {
  return async (request: Request) => {
    try {
      return await handler(request);
    } catch (error) {
      if (error instanceof HttpError) return json(request, { error: error.code }, error.status);
      console.error(error instanceof Error ? error.message : "request failed");
      return json(request, { error: "unavailable" }, 503);
    }
  };
}

function withCors(request: Request, response: Response): Response {
  const origin = request.headers.get("origin");
  if (!origin || !allowedOrigin(origin)) return response;
  const headers = new Headers(response.headers);
  headers.set("access-control-allow-origin", origin);
  headers.set("vary", "Origin");
  headers.set("access-control-allow-headers", "Authorization, Content-Type");
  headers.set("access-control-allow-methods", "GET, POST, DELETE, OPTIONS");
  headers.set("access-control-max-age", "86400");
  return new Response(response.body, { status: response.status, headers });
}

function allowedOrigin(origin: string): boolean {
  return STATIC_ORIGINS.has(origin);
}
