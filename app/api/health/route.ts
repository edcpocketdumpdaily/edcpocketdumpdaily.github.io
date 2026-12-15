import { sql } from "../../../server/db";
import { json, preflight, route } from "../../../server/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return preflight(request);
}

export const GET = route(async (request) => {
  await sql("select 1 as ok");
  return json(request, { ok: true });
});
