import { signInWithEmail, signOut, userFromRequest } from "../../../server/accounts";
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

const hits = new Map<string, { n: number; reset: number }>();

export function OPTIONS(request: Request) {
  return preflight(request);
}

export const GET = route(async (request) => {
  const user = await userFromRequest(request);
  return json(request, { email: user.email });
});

export const POST = route(async (request) => {
  if (!allowHit(hits, "session", 30)) throw new HttpError(429, "slow_down");
  const body = await readJson(request);
  if (!isRecord(body)) throw new HttpError(400, "invalid_json");
  const email = normalizeEmail(body.email);
  if (!email) throw new HttpError(400, "invalid_email");
  const session = await signInWithEmail(email);
  return json(request, session);
});

export const DELETE = route(async (request) => {
  await signOut(request);
  return json(request, { ok: true });
});
