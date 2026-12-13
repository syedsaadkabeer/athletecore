import { z } from "zod";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

const schema = z.object({
  member_id: z.coerce.number().int().positive(),
  amount: z.coerce.number().min(0.01).max(99999999),
  billing_month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
});

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function GET() {
  if (!(await getSession())) return fail("Please sign in", 401);
  const { rows } = await db.query("SELECT * FROM payments ORDER BY paid_on DESC, id DESC");
  return Response.json(rows);
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return fail("Please sign in", 401);

  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail("Check the payment details", 400);
  const p = body.data;

  try {
    const { rows } = await db.query(
      `INSERT INTO payments (member_id, amount, billing_month, recorded_by)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [p.member_id, p.amount, `${p.billing_month}-01`, session.userId]
    );
    return Response.json(rows[0], { status: 201 });
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code === "23505") return fail("This member has already paid for that month", 409);
    if (code === "23503") return fail("Member not found", 404);
    throw e;
  }
}