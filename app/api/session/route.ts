import { rejectAsInvalid, signInWithPassword, signOut, userFromRequest } from "../../../server/accounts";
import { HttpError, clientKey, isRecord, json, preflight, readJson, route } from "../../../server/http";
import { failureBucket, slotOpen, takeSlot } from "../../../server/limits";
import { normalizeEmail, normalizePassword } from "../../../server/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DAY_MS = 24 * 60 * 60_000;
const FAIL_WINDOW_MS = 10 * 60_000;

export function OPTIONS(request: Request) {
  return preflight(request);
}

export const GET = route(async (request) => {
  const user = await userFromRequest(request);
  return json(request, { email: user.email });
});

export const POST = route(async (request) => {
  const ip = clientKey(request);
  if (!(await takeSlot(`signin:${ip}`, 30, 60_000))) throw new HttpError(401, "invalid_login");
  const body = await readJson(request);
  if (!isRecord(body)) throw new HttpError(400, "invalid_json");
  const email = normalizeEmail(body.email);
  if (!email) throw new HttpError(400, "invalid_email");
  const password = normalizePassword(body.password);
  if (!password) throw new HttpError(400, "invalid_password");
  if (!(await slotOpen(failureBucket(email), 10))) return rejectAsInvalid(password);
  try {
    const session = await signInWithPassword(email, password, () =>
      takeSlot(`create:${ip}`, 5, DAY_MS),
    );
    return json(request, session);
  } catch (error) {
    if (error instanceof HttpError && error.status === 401) {
      await takeSlot(failureBucket(email), 10, FAIL_WINDOW_MS);
    }
    throw error;
  }
});

export const DELETE = route(async (request) => {
  await signOut(request);
  return json(request, { ok: true });
});
