import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";

const schema = z.object({ email: z.email(), password: z.string().min(1) });

export async function POST(request: Request) {
  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: "Enter a valid email and password" }, { status: 400 });
  }

  const { rows } = await db.query("SELECT * FROM users WHERE email = $1", [
    body.data.email.toLowerCase(),
  ]);
  const user = rows[0];

  if (!user || !(await bcrypt.compare(body.data.password, user.password_hash))) {
    return Response.json({ error: "Wrong email or password" }, { status: 401 });
  }

  await createSession({ userId: user.id, name: user.name, role: user.role });
  return Response.json({ name: user.name, role: user.role });
}