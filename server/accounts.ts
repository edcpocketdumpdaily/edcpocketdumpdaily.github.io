import { createHash, randomBytes, randomUUID } from "node:crypto";
import { sql } from "./db";
import { HttpError, bearer } from "./http";

const MAX_USERS = 5_000;
const MAX_SESSIONS = 8;

type UserRow = { id: string; email: string };

export async function signInWithEmail(email: string): Promise<{ email: string; token: string }> {
  const found = await sql<UserRow>("select id, email from users where email = $1", [email]);
  let user = found[0];
  if (!user) {
    const count = await sql<{ total: number }>("select count(*)::int as total from users");
    if (Number(count[0]?.total ?? 0) >= MAX_USERS) throw new HttpError(429, "slow_down");
    const inserted = await sql<UserRow>(
      `insert into users (id, email) values ($1, $2)
       on conflict (email) do update set email = excluded.email
       returning id, email`,
      [randomUUID(), email],
    );
    user = inserted[0];
  }
  if (!user) throw new HttpError(503, "unavailable");
  await sql("delete from sessions where expires_at <= now()");
  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  await sql(
    `insert into sessions (token_hash, user_id, expires_at)
     values ($1, $2, now() + interval '180 days')`,
    [tokenHash, user.id],
  );
  await sql(
    `delete from sessions
     where user_id = $1
       and token_hash not in (
         select token_hash from sessions
         where user_id = $1
         order by created_at desc
         limit $2
       )`,
    [user.id, MAX_SESSIONS],
  );
  return { email: user.email, token };
}

export async function userFromRequest(request: Request): Promise<UserRow> {
  const token = bearer(request);
  if (!token) throw new HttpError(401, "signed_out");
  const rows = await sql<UserRow>(
    `select users.id, users.email
     from sessions
     join users on users.id = sessions.user_id
     where sessions.token_hash = $1 and sessions.expires_at > now()`,
    [hashToken(token)],
  );
  const user = rows[0];
  if (!user) throw new HttpError(401, "signed_out");
  return user;
}

export async function signOut(request: Request): Promise<void> {
  const token = bearer(request);
  if (!token) return;
  await sql("delete from sessions where token_hash = $1", [hashToken(token)]);
}

export async function favoriteAsins(userId: string): Promise<string[]> {
  const rows = await sql<{ asin: string }>(
    "select asin from favorites where user_id = $1 order by created_at desc, asin asc",
    [userId],
  );
  return rows.map((row) => row.asin);
}

export async function toggleFavorite(userId: string, asin: string): Promise<string[]> {
  const removed = await sql<{ asin: string }>(
    "delete from favorites where user_id = $1 and asin = $2 returning asin",
    [userId, asin],
  );
  if (removed.length === 0) {
    const count = await sql<{ total: number }>(
      "select count(*)::int as total from favorites where user_id = $1",
      [userId],
    );
    if (Number(count[0]?.total ?? 0) >= 500) throw new HttpError(400, "too_many");
    await sql(
      "insert into favorites (user_id, asin) values ($1, $2) on conflict do nothing",
      [userId, asin],
    );
  }
  return favoriteAsins(userId);
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
