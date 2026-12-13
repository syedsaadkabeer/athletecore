import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { logActivity } from "@/lib/log";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  username: z.string().trim().toLowerCase().min(3).max(50).regex(/^[a-z0-9._-]+$/),
  password: z.string().min(8).max(72),
});

export async function POST(request: Request) {
  const session = await getSession();
  if (session?.role !== "admin") return Response.json({ error: "Admins only" }, { status: 403 });

  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: "Username: 3+ letters or numbers, no spaces. Password: 8+ characters" }, { status: 400 });
  }
  const { name, username, password } = body.data;

  try {
    await db.query(
      "INSERT INTO managers (gym_id, name, username, password_hash) VALUES ($1,$2,$3,$4)",
      [session.gymId, name, username, await bcrypt.hash(password, 12)]
    );
  } catch (e) {
    if ((e as { code?: string }).code === "23505") {
      return Response.json({ error: "That username is taken" }, { status: 409 });
    }
    throw e;
  }
  await logActivity(session, `Added manager @${username}`);
  return Response.json({ ok: true }, { status: 201 });
}