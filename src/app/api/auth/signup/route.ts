import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { appUrl, sendEmail } from "@/lib/email";
import { createToken } from "@/lib/tokens";

const schema = z.object({
  gym_name: z.string().trim().min(2).max(100),
  email: z.email().max(150),
  password: z.string().min(8).max(72),
});

export async function POST(request: Request) {
  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: "Enter a gym name, a real email and a password of 8+ characters" }, { status: 400 });
  }
  const { gym_name, email, password } = body.data;

  try {
    const { rows } = await db.query(
      "INSERT INTO gyms (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id",
      [gym_name, email.toLowerCase(), await bcrypt.hash(password, 12)]
    );
    const token = await createToken(rows[0].id, "verify", 24);
    await sendEmail(
      email,
      "Verify your AthleteCore account",
      `Welcome to AthleteCore!\n\nConfirm your email to activate ${gym_name}:\n${appUrl()}/verify?token=${token}\n\nThis link works for 24 hours. If you didn't sign up, ignore this email.`
    );
    return Response.json({ next: "/check-email" }, { status: 201 });
  } catch (e) {
    if ((e as { code?: string }).code === "23505") {
      return Response.json({ error: "That email is already registered" }, { status: 409 });
    }
    throw e;
  }
}