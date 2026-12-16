import { sql } from "../../../server/db";
import {
  HttpError,
  allowHit,
  isRecord,
  json,
  preflight,
  readJson,
  route,
} from "../../../server/http";
import { normalizeEmail } from "../../../server/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_ALERTS = 5_000;
const hits = new Map<string, { n: number; reset: number }>();

export function OPTIONS(request: Request) {
  return preflight(request);
}

export const POST = route(async (request) => {
  if (!allowHit(hits, "alerts", 30)) throw new HttpError(429, "slow_down");
  const body = await readJson(request);
  if (!isRecord(body)) throw new HttpError(400, "invalid_json");
  const email = normalizeEmail(body.email);
  if (!email) throw new HttpError(400, "invalid_email");
  const existing = await sql<{ email: string }>(
    "select email from alert_signups where email = $1",
    [email],
  );
  if (existing.length === 0) {
    const count = await sql<{ total: number }>("select count(*)::int as total from alert_signups");
    if (Number(count[0]?.total ?? 0) >= MAX_ALERTS) throw new HttpError(429, "slow_down");
  }
  await sql(
    "insert into alert_signups (email) values ($1) on conflict (email) do nothing",
    [email],
  );
  return json(request, { ok: true });
});
