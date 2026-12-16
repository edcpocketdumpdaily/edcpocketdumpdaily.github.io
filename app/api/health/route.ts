import { sql } from "../../../server/db";
import { HttpError, clientKey, json, preflight, route } from "../../../server/http";
import { takeSlot } from "../../../server/limits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return preflight(request);
}

export const GET = route(async (request) => {
  if (!(await takeSlot(`health:${clientKey(request)}`, 120, 60_000))) {
    throw new HttpError(429, "slow_down");
  }
  await sql("select 1 as ok");
  return json(request, { ok: true });
});
