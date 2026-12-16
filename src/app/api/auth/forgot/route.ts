import { db } from "@/lib/db";
import { appUrl, sendEmail } from "@/lib/email";
import { tooManyAttempts } from "@/lib/ratelimit";
import { createToken } from "@/lib/tokens";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const reply = Response.json({ next: "/forgot?sent=1" });
  if (!email || tooManyAttempts(`forgot:${email}`, 3)) return reply;

  const { rows } = await db.query("SELECT id, email_verified_at FROM gyms WHERE email=$1", [email]);
  const gym = rows[0];
  if (gym) {
    if (gym.email_verified_at) {
      const token = await createToken(gym.id, "reset", 1);
      await sendEmail(email, "Reset your AthleteCore password",
        `Choose a new password:\n${appUrl()}/reset?token=${token}\n\nThis link works for 1 hour. If you didn't ask for it, ignore this email.`);
    } else {
      const token = await createToken(gym.id, "verify", 24);
      await sendEmail(email, "Verify your AthleteCore account",
        `Confirm your email first:\n${appUrl()}/verify?token=${token}\n\nThis link works for 24 hours.`);
    }
  }
  return reply;
}