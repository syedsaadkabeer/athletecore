import { z } from "zod";
import { db } from "@/lib/db";
import { getSession, startSession } from "@/lib/auth";
import { logActivity } from "@/lib/log";

const schema = z.object({ name: z.string().trim().min(2).max(100) });

export async function PUT(request: Request) {
  const session = await getSession();
  if (session?.role !== "admin") return Response.json({ error: "Admins only" }, { status: 403 });

  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Enter a business name (2+ characters)" }, { status: 400 });

  await db.query("UPDATE gyms SET name=$1 WHERE id=$2", [body.data.name, session.gymId]);
  await startSession({ ...session, name: body.data.name });
  await logActivity(session, `Renamed business to ${body.data.name}`);
  return Response.json({ ok: true });
}