import { db } from "@/lib/db";
import { appUrl, sendEmail } from "@/lib/email";
import { tooManyAttempts } from "@/lib/ratelimit";
import { createToken } from "@/lib/tokens";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const reply = Response.json({ next: "/check-email?sent=1" });
  if (!email || tooManyAttempts(`resend:${email}`, 3)) return reply;

  const { rows } = await db.query("SELECT id FROM gyms WHERE email=$1 AND email_verified_at IS NULL", [email]);
  if (rows[0]) {
    const token = await createToken(rows[0].id, "verify", 24);
    await sendEmail(email, "Verify your AthleteCore account",
      `Confirm your email:\n${appUrl()}/verify?token=${token}\n\nThis link works for 24 hours.`);
  }
  return reply;
}