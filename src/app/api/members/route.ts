import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { encrypt } from "@/lib/crypto";
import { logActivity } from "@/lib/log";
import { memberSchema } from "@/lib/members";
import { checkServices, saveServices } from "@/lib/memberServices";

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

    const svc = await checkServices(client, session.gymId, m.service_ids);
    if (!svc.ok) {
      await client.query("ROLLBACK");
      return Response.json({ error: svc.error }, { status: 400 });
    }

    const { rows } = await client.query(
      `INSERT INTO members (gym_id, member_no, full_name, phone, address, nic_encrypted,
         date_of_birth, joined_on, status)
       VALUES ($1, COALESCE($2::int, (SELECT COALESCE(MAX(member_no),0)+1 FROM members WHERE gym_id=$1)),
         $3, $4, $5, $6, $7, COALESCE($8, CURRENT_DATE), $9)
       RETURNING id, member_no`,
      [session.gymId, m.member_no === "" ? null : m.member_no, m.full_name, m.phone, m.address,
       m.nic ? encrypt(m.nic) : null, m.date_of_birth || null, m.joined_on || null, m.status]
    );
    await saveServices(client, session.gymId, rows[0].id, svc.ids);
    await client.query("COMMIT");

    await logActivity(session, `Added member #${rows[0].member_no} ${m.full_name}`);
    return Response.json({ next: `/dashboard/members/${rows[0].id}` }, { status: 201 });
  } catch (e) {
    await client.query("ROLLBACK");
    const err = e as { code?: string; constraint?: string };
    if (err.code === "23505") {
      const dup = err.constraint?.includes("member_no") ? "That membership number is already used" : "That phone number is already registered";
      return Response.json({ error: dup }, { status: 409 });
    }
    throw e;
  } finally {
    client.release();
  }
}