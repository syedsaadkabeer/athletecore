import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { logActivity } from "@/lib/log";

type Context = { params: Promise<{ id: string }> };

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(_request: Request, { params }: Context) {
  const session = await getSession();
  if (!session) return fail("Please sign in", 401);
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return fail("Invalid member", 400);

  const { rowCount } = await db.query(
    `INSERT INTO attendance (gym_id, member_id, day)
     SELECT gym_id, id, CURRENT_DATE FROM members
     WHERE id=$1 AND gym_id=$2 AND status='active'
     ON CONFLICT DO NOTHING`,
    [id, session.gymId]
  );
  if (!rowCount) return fail("Already marked today, or member is inactive", 409);
  await logActivity(session, `Manually marked member ID ${id} present`);
  return Response.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: Context) {
  const session = await getSession();
  if (session?.role !== "admin") return fail("Admins only", 403);
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return fail("Invalid member", 400);

  const { rowCount } = await db.query(
    "DELETE FROM attendance WHERE member_id=$1 AND gym_id=$2 AND day=CURRENT_DATE",
    [id, session.gymId]
  );
  if (!rowCount) return fail("Not marked today", 404);
  await logActivity(session, `Removed today's attendance for member ID ${id}`);
  return Response.json({ ok: true });
}