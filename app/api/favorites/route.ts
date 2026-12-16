import { favoriteAsins, toggleFavorite, userFromRequest } from "../../../server/accounts";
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
import { normalizeAsin } from "../../../server/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const hits = new Map<string, { n: number; reset: number }>();

export function OPTIONS(request: Request) {
  return preflight(request);
}

export const GET = route(async (request) => {
  if (!allowHit(hits, clientKey(request), 60)) throw new HttpError(429, "slow_down");
  const user = await userFromRequest(request);
  return json(request, { asins: await favoriteAsins(user.id) });
});

export const POST = route(async (request) => {
  if (!allowHit(hits, clientKey(request), 60)) throw new HttpError(429, "slow_down");
  const user = await userFromRequest(request);
  const body = await readJson(request);
  if (!isRecord(body)) throw new HttpError(400, "invalid_json");
  const asin = normalizeAsin(body.asin);
  if (!asin) throw new HttpError(400, "invalid_asin");
  return json(request, { asins: await toggleFavorite(user.id, asin) });
});
