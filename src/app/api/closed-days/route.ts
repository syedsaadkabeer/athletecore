import { z } from "zod";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { logActivity } from "@/lib/log";

const schema = z.object({ day: z.iso.date(), closed: z.boolean() });

export async function POST(request: Request) {
  const session = await getSession();
  if (session?.role !== "admin") return Response.json({ error: "Admins only" }, { status: 403 });
  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Choose a date" }, { status: 400 });
  const { day, closed } = body.data;

  await db.query(
    closed
      ? "INSERT INTO closed_days (gym_id, day) VALUES ($1,$2) ON CONFLICT DO NOTHING"
      : "DELETE FROM closed_days WHERE gym_id=$1 AND day=$2",
    [session.gymId, day]
  );
  await logActivity(session, `${closed ? "Marked gym closed on" : "Reopened"} ${day}`);
  return Response.json({ ok: true });
}