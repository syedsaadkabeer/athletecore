import { z } from "zod";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { logActivity } from "@/lib/log";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  price: z.coerce.number().min(0.01).max(99999999),
});

export async function POST(request: Request) {
  const session = await getSession();
  if (session?.role !== "admin") return Response.json({ error: "Admins only" }, { status: 403 });

  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Enter a service name and a price above 0" }, { status: 400 });

  try {
    await db.query("INSERT INTO services (gym_id, name, price) VALUES ($1,$2,$3)", [
      session.gymId, body.data.name, body.data.price,
    ]);
  } catch (e) {
    if ((e as { code?: string }).code === "23505") {
      return Response.json({ error: "You already have a service with that name" }, { status: 409 });
    }
    throw e;
  }
  await logActivity(session, `Added service ${body.data.name} (Rs ${body.data.price})`);
  return Response.json({ ok: true }, { status: 201 });
}