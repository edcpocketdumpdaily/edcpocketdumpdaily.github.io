import { favoriteAsins, toggleFavorite, userFromRequest } from "../../../server/accounts";
import { HttpError, clientKey, isRecord, json, preflight, readJson, route } from "../../../server/http";
import { takeSlot } from "../../../server/limits";
import { normalizeAsin } from "../../../server/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return preflight(request);
}

export const GET = route(async (request) => {
  if (!(await takeSlot(`favorites:${clientKey(request)}`, 60, 60_000))) {
    throw new HttpError(429, "slow_down");
  }
  const user = await userFromRequest(request);
  return json(request, { asins: await favoriteAsins(user.id) });
});

export const POST = route(async (request) => {
  if (!(await takeSlot(`favorites:${clientKey(request)}`, 60, 60_000))) {
    throw new HttpError(429, "slow_down");
  }
  const user = await userFromRequest(request);
  const body = await readJson(request);
  if (!isRecord(body)) throw new HttpError(400, "invalid_json");
  const asin = normalizeAsin(body.asin);
  if (!asin) throw new HttpError(400, "invalid_asin");
  return json(request, { asins: await toggleFavorite(user.id, asin) });
});
