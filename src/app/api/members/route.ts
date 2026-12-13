import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { encrypt } from "@/lib/crypto";
import { logActivity } from "@/lib/log";
import { memberSchema } from "@/lib/members";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return Response.json({ error: "Please sign in" }, { status: 401 });
  const body = memberSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Check the member details" }, { status: 400 });
  const m = body.data;

  const client = await db.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT id FROM gyms WHERE id=$1 FOR UPDATE", [session.gymId]);
    const { rows } = await client.query(
      `INSERT INTO members (gym_id, member_no, full_name, phone, address, nic_encrypted,
         date_of_birth, joined_on, monthly_fee, status)
       VALUES ($1, (SELECT COALESCE(MAX(member_no),0)+1 FROM members WHERE gym_id=$1),
         $2, $3, $4, $5, $6, COALESCE($7, CURRENT_DATE), $8, $9)
       RETURNING id, member_no`,
      [session.gymId, m.full_name, m.phone, m.address, m.nic ? encrypt(m.nic) : null,
       m.date_of_birth || null, m.joined_on || null, m.monthly_fee, m.status]
    );
    await client.query("COMMIT");
    await logActivity(session, `Added member #${rows[0].member_no} ${m.full_name}`);
    return Response.json({ next: `/dashboard/members/${rows[0].id}` }, { status: 201 });
  } catch (e) {
    await client.query("ROLLBACK");
    if ((e as { code?: string }).code === "23505") {
      return Response.json({ error: "That phone number is already registered" }, { status: 409 });
    }
    throw e;
  } finally {
    client.release();
  }
}