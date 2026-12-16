import { isCatalogAsin } from "../../../server/catalog-asins";
import { sql } from "../../../server/db";
import { HttpError, clientKey, empty, isRecord, preflight, readJson, route } from "../../../server/http";
import { takeSlot } from "../../../server/limits";
import { normalizeAsin } from "../../../server/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return preflight(request);
}

export const POST = route(async (request) => {
  if (!(await takeSlot(`clicks:${clientKey(request)}`, 60, 60_000))) throw new HttpError(429, "slow_down");
  const body = await readJson(request);
  if (!isRecord(body)) throw new HttpError(400, "invalid_json");
  const asin = normalizeAsin(body.asin);
  if (!asin || !isCatalogAsin(asin)) throw new HttpError(400, "invalid_asin");
  await sql(
    `insert into click_counts (asin, clicks) values ($1, 1)
     on conflict (asin) do update
     set clicks = click_counts.clicks + 1, updated_at = now()
     where click_counts.clicks < 2000000000`,
    [asin],
  );
  return empty(request, 204);
});
