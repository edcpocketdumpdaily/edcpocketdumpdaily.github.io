import { sql } from "../../../server/db";
import {
  HttpError,
  allowHit,
  clientKey,
  isRecord,
  json,
  preflight,
  readJson,
  route,
} from "../../../server/http";
import { normalizeEmail } from "../../../server/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const hits = new Map<string, { n: number; reset: number }>();

export function OPTIONS(request: Request) {
  return preflight(request);
}

export const POST = route(async (request) => {
  if (!allowHit(hits, clientKey(request), 10, 60 * 60_000)) throw new HttpError(429, "slow_down");
  const body = await readJson(request);
  if (!isRecord(body)) throw new HttpError(400, "invalid_json");
  const email = normalizeEmail(body.email);
  if (!email) throw new HttpError(400, "invalid_email");
  await sql(
    "insert into alert_signups (email) values ($1) on conflict (email) do nothing",
    [email],
  );
  return json(request, { ok: true });
});
