import { sql } from "../../../server/db";
import {
  HttpError,
  allowHit,
  bearer,
  clientKey,
  isRecord,
  json,
  preflight,
  readJson,
  route,
} from "../../../server/http";
import { codeMatches, issueStatsToken, statsCode, statsTokenValid } from "../../../server/stats-gate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const hits = new Map<string, { n: number; reset: number }>();

export function OPTIONS(request: Request) {
  return preflight(request);
}

export const GET = route(async (request) => {
  if (!statsCode()) throw new HttpError(503, "stats_not_configured");
  const token = bearer(request);
  if (!token || !statsTokenValid(token)) throw new HttpError(401, "locked");
  const signups = await sql<{ total: number }>("select count(*)::int as total from alert_signups");
  const clicks = await sql<{ asin: string; clicks: number }>(
    "select asin, clicks from click_counts order by clicks desc, asin asc limit 20",
  );
  return json(request, {
    signups: Number(signups[0]?.total ?? 0),
    clicks: clicks.map((row) => ({ asin: row.asin, clicks: Number(row.clicks) })),
  });
});

export const POST = route(async (request) => {
  if (!statsCode()) throw new HttpError(503, "stats_not_configured");
  if (!allowHit(hits, clientKey(request), 10)) throw new HttpError(429, "slow_down");
  const body = await readJson(request);
  if (!isRecord(body) || typeof body.code !== "string") throw new HttpError(400, "invalid_code");
  if (!codeMatches(body.code)) throw new HttpError(401, "locked");
  const token = issueStatsToken();
  if (!token) throw new HttpError(503, "stats_not_configured");
  return json(request, { token });
});
