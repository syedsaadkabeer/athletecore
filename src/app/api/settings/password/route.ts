import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { logActivity } from "@/lib/log";
import { clearAttempts, tooManyAttempts } from "@/lib/ratelimit";

const schema = z.object({ current: z.string().min(1), next: z.string().min(8).max(72) });

export async function PUT(request: Request) {
  const session = await getSession();
  if (session?.role !== "admin") return Response.json({ error: "Admins only" }, { status: 403 });

  const key = `password:${session.gymId}`;
  if (tooManyAttempts(key)) {
    return Response.json({ error: "Too many attempts. Try again in 15 minutes" }, { status: 429 });
  }

  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "New password must be 8+ characters" }, { status: 400 });

  const { rows } = await db.query("SELECT password_hash FROM gyms WHERE id=$1", [session.gymId]);
  if (!(await bcrypt.compare(body.data.current, rows[0].password_hash))) {
    return Response.json({ error: "Current password is wrong" }, { status: 401 });
  }

  clearAttempts(key);
  await db.query("UPDATE gyms SET password_hash=$1 WHERE id=$2", [await bcrypt.hash(body.data.next, 12), session.gymId]);
  await logActivity(session, "Changed the account password");
  return Response.json({ ok: true });
}