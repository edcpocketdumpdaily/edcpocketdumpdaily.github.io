import { sql } from "../../../server/db";
import { HttpError, allowHit, clientKey, json, preflight, route } from "../../../server/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const hits = new Map<string, { n: number; reset: number }>();

export function OPTIONS(request: Request) {
  return preflight(request);
}

export const GET = route(async (request) => {
  if (!allowHit(hits, clientKey(request), 120)) throw new HttpError(429, "slow_down");
  await sql("select 1 as ok");
  return json(request, { ok: true });
});
