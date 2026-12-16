import { createHash } from "node:crypto";
import { sql } from "./db";

export async function takeSlot(bucket: string, limit: number, windowMs: number): Promise<boolean> {
  const windowSeconds = Math.max(1, Math.ceil(windowMs / 1000));
  await sql("delete from rate_limits where reset_at < now() - interval '2 days'");
  const rows = await sql<{ hits: number }>(
    `insert into rate_limits (bucket, hits, reset_at)
     values ($1, 1, now() + ($2 * interval '1 second'))
     on conflict (bucket) do update
     set hits = case
           when rate_limits.reset_at <= now() then 1
           else rate_limits.hits + 1
         end,
         reset_at = case
           when rate_limits.reset_at <= now() then now() + ($2 * interval '1 second')
           else rate_limits.reset_at
         end
     returning hits`,
    [bucket, windowSeconds],
  );
  return Number(rows[0]?.hits ?? 1) <= limit;
}

export async function slotOpen(bucket: string, limit: number): Promise<boolean> {
  const rows = await sql<{ hits: number }>(
    "select hits from rate_limits where bucket = $1 and reset_at > now()",
    [bucket],
  );
  if (rows.length === 0) return true;
  return Number(rows[0]?.hits ?? 0) < limit;
}

export function failureBucket(email: string): string {
  return `fail:${createHash("sha256").update(email).digest("hex")}`;
}
