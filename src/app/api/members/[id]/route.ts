import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { encrypt } from "@/lib/crypto";
import { logActivity } from "@/lib/log";
import { memberSchema } from "@/lib/members";

type Context = { params: Promise<{ id: string }> };

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function PUT(request: Request, { params }: Context) {
  const session = await getSession();
  if (session?.role !== "admin") return fail("Admins only", 403);
  const id = Number((await params).id);
  const body = memberSchema.safeParse(await request.json().catch(() => null));
  if (!Number.isInteger(id) || !body.success) return fail("Check the member details", 400);
  const m = body.data;

  try {
    const { rows } = await db.query(
      `UPDATE members SET full_name=$1, phone=$2, address=$3, nic_encrypted=$4,
         date_of_birth=$5, joined_on=COALESCE($6, joined_on), monthly_fee=$7, status=$8
       WHERE id=$9 AND gym_id=$10 RETURNING member_no`,
      [m.full_name, m.phone, m.address, m.nic ? encrypt(m.nic) : null,
       m.date_of_birth || null, m.joined_on || null, m.monthly_fee, m.status, id, session.gymId]
    );
    if (!rows[0]) return fail("Member not found", 404);
    await logActivity(session, `Edited member #${rows[0].member_no} ${m.full_name}`);
    return Response.json({ next: `/dashboard/members/${id}` });
  } catch (e) {
    if ((e as { code?: string }).code === "23505") return fail("That phone number is already registered", 409);
    throw e;
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  const session = await getSession();
  if (session?.role !== "admin") return fail("Admins only", 403);
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return fail("Invalid member", 400);

  try {
    const { rows } = await db.query(
      "DELETE FROM members WHERE id=$1 AND gym_id=$2 RETURNING member_no, full_name",
      [id, session.gymId]
    );
    if (!rows[0]) return fail("Member not found", 404);
    await logActivity(session, `Deleted member #${rows[0].member_no} ${rows[0].full_name}`);
    return Response.json({ ok: true });
  } catch (e) {
    if ((e as { code?: string }).code === "23503") return fail("This member has payments. Mark them inactive instead", 409);
    throw e;
  }
}