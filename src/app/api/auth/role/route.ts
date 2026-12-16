import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { getGym, startSession } from "@/lib/auth";
import { clearAttempts, tooManyAttempts } from "@/lib/ratelimit";

export async function POST(request: Request) {
  const gym = await getGym();
  if (!gym) return Response.json({ error: "Sign in to your gym first" }, { status: 401 });

  const body = await request.json().catch(() => null);
  const role = body?.role === "admin" ? "admin" : "manager";
  const login = String(body?.login ?? "").trim().toLowerCase();
  const key = `role:${gym.gymId}:${role}:${login}`;

  if (tooManyAttempts(key)) {
    return Response.json({ error: "Too many attempts. Try again in 15 minutes" }, { status: 429 });
  }

  const { rows } =
    role === "admin"
      ? await db.query("SELECT * FROM gyms WHERE id=$1 AND email=$2", [gym.gymId, login])
      : await db.query(
          "SELECT * FROM managers WHERE gym_id=$1 AND username=$2 AND deleted_at IS NULL",
          [gym.gymId, login]
        );
  const user = rows[0];

  if (!user || !(await bcrypt.compare(String(body?.password ?? ""), user.password_hash))) {
    return Response.json({ error: "Wrong login or password" }, { status: 401 });
  }

  clearAttempts(key);
  await startSession({
    gymId: gym.gymId,
    role,
    name: user.name,
    managerId: role === "manager" ? user.id : null,
  });
  return Response.json({ next: "/dashboard" });
}