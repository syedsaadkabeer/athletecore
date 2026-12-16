import { createHash, randomBytes } from "crypto";
import { db } from "@/lib/db";

export type Purpose = "verify" | "reset";

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createToken(gymId: number, purpose: Purpose, hours: number) {
  const token = randomBytes(32).toString("hex");
  await db.query("DELETE FROM email_tokens WHERE gym_id=$1 AND purpose=$2", [gymId, purpose]);
  await db.query(
    `INSERT INTO email_tokens (gym_id, purpose, token_hash, expires_at)
     VALUES ($1, $2, $3, now() + make_interval(hours => $4))`,
    [gymId, purpose, hash(token), hours]
  );
  return token;
}

export async function useToken(token: string, purpose: Purpose) {
  const { rows } = await db.query(
    `UPDATE email_tokens SET used_at = now()
     WHERE token_hash=$1 AND purpose=$2 AND used_at IS NULL AND expires_at > now()
     RETURNING gym_id`,
    [hash(token), purpose]
  );
  return rows[0]?.gym_id as number | undefined;
}