import { z } from "zod";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { logActivity } from "@/lib/log";

const schema = z.object({ fee: z.coerce.number().min(1).max(99999999) });

export async function PUT(request: Request) {
  const session = await getSession();
  if (session?.role !== "admin") return Response.json({ error: "Admins only" }, { status: 403 });

  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Enter a fee of at least 1" }, { status: 400 });

  await db.query("UPDATE gyms SET monthly_fee=$1 WHERE id=$2", [body.data.fee, session.gymId]);
  await logActivity(session, `Set the monthly fee to Rs ${body.data.fee}`);
  return Response.json({ ok: true });
}