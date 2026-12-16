import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { logActivity } from "@/lib/log";
import { checkServices, saveServices } from "@/lib/memberServices";
import { removeProof, saveProof } from "@/lib/proof";

type Context = { params: Promise<{ id: string }> };

const fail = (error: string, status: number) => Response.json({ error }, { status });
const validMonth = (m: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(m);
const badFile = "Proof must be a JPG, PNG or PDF up to 4 MB";

async function findPayment(memberId: number, gymId: number, month: string) {
  const { rows } = await db.query(
    `SELECT p.id, p.proof_file, m.full_name FROM payments p JOIN members m ON m.id=p.member_id
     WHERE p.member_id=$1 AND p.gym_id=$2 AND p.billing_month=$3`,
    [memberId, gymId, `${month}-01`]
  );
  return rows[0];
}

export async function POST(request: Request, { params }: Context) {
  const session = await getSession();
  if (!session) return fail("Please sign in", 401);
  const id = Number((await params).id);
  const form = await request.formData();
  const month = String(form.get("month"));
  if (!Number.isInteger(id) || !validMonth(month)) return fail("Check the payment details", 400);

  const member = await db.query(
    `SELECT full_name FROM members WHERE id=$1 AND gym_id=$2
     AND $3::date BETWEEN date_trunc('month', joined_on) AND CURRENT_DATE`,
    [id, session.gymId, `${month}-01`]
  );
  if (!member.rows[0]) return fail("Member or month not found", 404);

  const file = form.get("proof");
  let proof: string | null = null;
  if (file instanceof File && file.size) {
    proof = await saveProof(file);
    if (!proof) return fail(badFile, 400);
  }

  const wanted = form.getAll("service_id").map(Number).filter(Number.isInteger);
  const client = await db.connect();
  try {
    await client.query("BEGIN");

    const svc = await checkServices(client, session.gymId, wanted);
    if (!svc.ok) {
      await client.query("ROLLBACK");
      await removeProof(proof);
      return fail(svc.error, 400);
    }

    let amount: number;
    if (svc.ids.length) {
      const { rows } = await client.query(
        "SELECT COALESCE(SUM(price),0) AS total FROM services WHERE gym_id=$1 AND id = ANY($2::int[])",
        [session.gymId, svc.ids]
      );
      amount = Number(rows[0].total);
    } else {
      const { rows } = await client.query("SELECT monthly_fee FROM gyms WHERE id=$1", [session.gymId]);
      amount = Number(rows[0].monthly_fee);
      if (!(amount > 0)) {
        await client.query("ROLLBACK");
        await removeProof(proof);
        return fail("Ask the admin to set the monthly fee in Settings first", 409);
      }
    }

    const paid = await client.query(
      `INSERT INTO payments (gym_id, member_id, billing_month, amount, proof_file, manager_id)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      [session.gymId, id, `${month}-01`, amount, proof, session.managerId]
    );
    if (svc.ids.length) {
      await client.query(
        `INSERT INTO payment_services (payment_id, service_id, price)
         SELECT $1, id, price FROM services WHERE gym_id=$2 AND id = ANY($3::int[])`,
        [paid.rows[0].id, session.gymId, svc.ids]
      );
      await saveServices(client, session.gymId, id, svc.ids);
    }
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    await removeProof(proof);
    if ((e as { code?: string }).code === "23505") return fail("Already marked paid", 409);
    throw e;
  } finally {
    client.release();
  }

  await logActivity(session, `Marked ${month} paid for ${member.rows[0].full_name}`);
  return Response.json({ ok: true }, { status: 201 });
}

export async function PUT(request: Request, { params }: Context) {
  const session = await getSession();
  if (session?.role !== "admin") return fail("Admins only", 403);
  const id = Number((await params).id);
  const form = await request.formData();
  const month = String(form.get("month"));
  const file = form.get("proof");
  if (!Number.isInteger(id) || !validMonth(month) || !(file instanceof File)) return fail("Choose a file", 400);

  const payment = await findPayment(id, session.gymId, month);
  if (!payment) return fail("Payment not found", 404);
  const proof = await saveProof(file);
  if (!proof) return fail(badFile, 400);

  await db.query("UPDATE payments SET proof_file=$1 WHERE id=$2", [proof, payment.id]);
  await removeProof(payment.proof_file);
  await logActivity(session, `Updated ${month} proof for ${payment.full_name}`);
  return Response.json({ ok: true });
}

export async function DELETE(request: Request, { params }: Context) {
  const session = await getSession();
  if (session?.role !== "admin") return fail("Admins only", 403);
  const id = Number((await params).id);
  const search = new URL(request.url).searchParams;
  const month = search.get("month") ?? "";
  if (!Number.isInteger(id) || !validMonth(month)) return fail("Invalid request", 400);

  const payment = await findPayment(id, session.gymId, month);
  if (!payment) return fail("Payment not found", 404);
  const proofOnly = search.has("proofOnly");

  await db.query(
    proofOnly ? "UPDATE payments SET proof_file=NULL WHERE id=$1" : "DELETE FROM payments WHERE id=$1",
    [payment.id]
  );
  await removeProof(payment.proof_file);
  await logActivity(session, `${proofOnly ? "Deleted proof for" : "Marked unpaid"} ${month}, ${payment.full_name}`);
  return Response.json({ ok: true });
}