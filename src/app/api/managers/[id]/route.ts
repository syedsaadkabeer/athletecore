import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { logActivity } from "@/lib/log";

type Context = { params: Promise<{ id: string }> };

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  username: z.string().trim().toLowerCase().min(3).max(50).regex(/^[a-z0-9._-]+$/),
  password: z.union([z.string().min(8).max(72), z.literal("")]),
});

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function PUT(request: Request, { params }: Context) {
  const session = await getSession();
  if (session?.role !== "admin") return fail("Admins only", 403);
  const id = Number((await params).id);
  const body = schema.safeParse(await request.json().catch(() => null));
  if (!Number.isInteger(id) || !body.success) return fail("Check the manager details", 400);
  const { name, username, password } = body.data;
  const hash = password ? await bcrypt.hash(password, 12) : null;

  try {
    const { rowCount } = await db.query(
      `UPDATE managers SET name=$1, username=$2, password_hash=COALESCE($3, password_hash)
       WHERE id=$4 AND gym_id=$5 AND deleted_at IS NULL`,
      [name, username, hash, id, session.gymId]
    );
    if (!rowCount) return fail("Manager not found", 404);
  } catch (e) {
    if ((e as { code?: string }).code === "23505") return fail("That username is taken", 409);
    throw e;
  }
  await logActivity(session, `Edited manager @${username}`);
  return Response.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: Context) {
  const session = await getSession();
  if (session?.role !== "admin") return fail("Admins only", 403);
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return fail("Invalid manager", 400);

  const { rows } = await db.query(
    `UPDATE managers SET deleted_at=now()
     WHERE id=$1 AND gym_id=$2 AND deleted_at IS NULL RETURNING username`,
    [id, session.gymId]
  );
  if (!rows[0]) return fail("Manager not found", 404);
  await logActivity(session, `Deleted manager @${rows[0].username}`);
  return Response.json({ ok: true });
}