import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { startGym, startSession } from "@/lib/auth";
import { clearAttempts, tooManyAttempts } from "@/lib/ratelimit";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = String(body?.email ?? "").toLowerCase();

  if (tooManyAttempts(`login:${email}`)) {
    return Response.json({ error: "Too many attempts. Try again in 15 minutes" }, { status: 429 });
  }

  const { rows } = await db.query("SELECT * FROM gyms WHERE email=$1", [email]);
  const gym = rows[0];

  if (!gym || !(await bcrypt.compare(String(body?.password ?? ""), gym.password_hash))) {
    return Response.json({ error: "Wrong email or password" }, { status: 401 });
  }
  if (!gym.email_verified_at) {
    return Response.json({ error: "Please verify your email first. Use “Resend verification email” below." }, { status: 403 });
  }

  clearAttempts(`login:${email}`);
  await startGym(gym.id);
  (await cookies()).delete("session");

  const managers = await db.query(
    "SELECT 1 FROM managers WHERE gym_id=$1 AND deleted_at IS NULL LIMIT 1",
    [gym.id]
  );
  if (managers.rowCount) return Response.json({ next: "/role" });

  await startSession({ gymId: gym.id, role: "admin", name: gym.name, managerId: null });
  return Response.json({ next: "/dashboard" });
}