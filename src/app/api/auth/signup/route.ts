import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { startGym, startSession } from "@/lib/auth";

const schema = z.object({
  gym_name: z.string().trim().min(2).max(100),
  email: z.email().max(150),
  password: z.string().min(8).max(72),
});

export async function POST(request: Request) {
  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: "Enter a gym name, email and password of 8+ characters" }, { status: 400 });
  }
  const { gym_name, email, password } = body.data;

  try {
    const { rows } = await db.query(
      "INSERT INTO gyms (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id",
      [gym_name, email.toLowerCase(), await bcrypt.hash(password, 12)]
    );
    await startGym(rows[0].id);
    await startSession({ gymId: rows[0].id, role: "admin", name: gym_name, managerId: null });
    return Response.json({ next: "/dashboard" }, { status: 201 });
  } catch (e) {
    if ((e as { code?: string }).code === "23505") {
      return Response.json({ error: "That email is already registered" }, { status: 409 });
    }
    throw e;
  }
}