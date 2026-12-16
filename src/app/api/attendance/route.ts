import { z } from "zod";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { tooManyAttempts } from "@/lib/ratelimit";

const schema = z.object({ member_no: z.coerce.number().int().min(1).max(99999999) });

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return Response.json({ error: "Please sign in" }, { status: 401 });
  if (tooManyAttempts(`checkin:${session.gymId}`, 120, 60 * 1000)) {
    return Response.json({ error: "Too many check-ins at once. Wait a moment" }, { status: 429 });
  }

  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Enter a membership number" }, { status: 400 });

  const { rows } = await db.query(
    "SELECT id, full_name, status FROM members WHERE gym_id=$1 AND member_no=$2",
    [session.gymId, body.data.member_no]
  );
  const member = rows[0];
  if (!member) return Response.json({ error: "No member with that number" }, { status: 404 });
  if (member.status !== "active") {
    return Response.json({ error: `${member.full_name} is inactive. Ask the admin.` }, { status: 409 });
  }

  const { rowCount } = await db.query(
    `INSERT INTO attendance (gym_id, member_id, day) VALUES ($1, $2, CURRENT_DATE)
     ON CONFLICT DO NOTHING`,
    [session.gymId, member.id]
  );
  return Response.json({ name: member.full_name, already: !rowCount });
}