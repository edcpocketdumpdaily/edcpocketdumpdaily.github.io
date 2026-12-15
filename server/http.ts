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

export async function readJson(request: Request): Promise<unknown> {
  const text = await request.text();
  if (text.length > 8_000) throw new HttpError(413, "too_large");
  if (text.trim() === "") return {};
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new HttpError(400, "invalid_json");
  }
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

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  if (forwarded !== "") return forwarded.slice(0, 80);
  return "local";
}

export function allowHit(bucket: Map<string, { n: number; reset: number }>, key: string, limit: number): boolean {
  const now = Date.now();
  if (bucket.size > 5_000) bucket.clear();
  const row = bucket.get(key);
  if (!row || row.reset < now) {
    bucket.set(key, { n: 1, reset: now + 60_000 });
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
  if (STATIC_ORIGINS.has(origin)) return true;
  try {
    const url = new URL(origin);
    if (url.protocol !== "https:") return false;
    return url.hostname.endsWith(".apps.grok.bot") || url.hostname.endsWith(".vercel.app");
  } catch {
    return false;
  }
}
