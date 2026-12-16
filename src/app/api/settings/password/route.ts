import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { appUrl, sendEmail } from "@/lib/email";
import { logActivity } from "@/lib/log";
import { tooManyAttempts } from "@/lib/ratelimit";
import { createToken } from "@/lib/tokens";

const mask = (email: string) => {
  const [name, domain] = email.split("@");
  return `${name[0]}***@${domain}`;
};

export async function POST() {
  const session = await getSession();
  if (session?.role !== "admin") return Response.json({ error: "Admins only" }, { status: 403 });

  if (tooManyAttempts(`pwlink:${session.gymId}`, 3)) {
    return Response.json({ error: "Too many requests. Try again in 15 minutes" }, { status: 429 });
  }

  const { rows } = await db.query("SELECT email FROM gyms WHERE id=$1", [session.gymId]);
  const email: string = rows[0].email;
  const token = await createToken(session.gymId, "reset", 1);

  const sent = await sendEmail(
    email,
    "Change your AthleteCore password",
    `Someone asked to change the password for your gym account.\n\nChoose a new password:\n${appUrl()}/reset?token=${token}\n\nThis link works once, for 1 hour. If you didn't ask for it, ignore this email and your password stays the same.`
  );
  if (!sent) return Response.json({ error: "Couldn't send the email. Try again shortly" }, { status: 502 });

  await logActivity(session, "Requested a password change link");
  return Response.json({ email: mask(email) });
}