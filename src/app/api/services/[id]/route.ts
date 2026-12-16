import { z } from "zod";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { logActivity } from "@/lib/log";

type Context = { params: Promise<{ id: string }> };

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  price: z.coerce.number().min(0.01).max(99999999),
});

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function PUT(request: Request, { params }: Context) {
  const session = await getSession();
  if (session?.role !== "admin") return fail("Admins only", 403);
  const id = Number((await params).id);
  const body = schema.safeParse(await request.json().catch(() => null));
  if (!Number.isInteger(id) || !body.success) return fail("Enter a service name and a price above 0", 400);

  try {
    const { rowCount } = await db.query(
      "UPDATE services SET name=$1, price=$2 WHERE id=$3 AND gym_id=$4 AND deleted_at IS NULL",
      [body.data.name, body.data.price, id, session.gymId]
    );
    if (!rowCount) return fail("Service not found", 404);
  } catch (e) {
    if ((e as { code?: string }).code === "23505") return fail("You already have a service with that name", 409);
    throw e;
  }
  await logActivity(session, `Edited service ${body.data.name} (Rs ${body.data.price})`);
  return Response.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: Context) {
  const session = await getSession();
  if (session?.role !== "admin") return fail("Admins only", 403);
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return fail("Invalid service", 400);

  const { rows } = await db.query(
    "UPDATE services SET deleted_at=now() WHERE id=$1 AND gym_id=$2 AND deleted_at IS NULL RETURNING name",
    [id, session.gymId]
  );
  if (!rows[0]) return fail("Service not found", 404);
  await db.query("DELETE FROM member_services WHERE service_id=$1 AND gym_id=$2", [id, session.gymId]);
  await logActivity(session, `Deleted service ${rows[0].name}`);
  return Response.json({ ok: true });
}