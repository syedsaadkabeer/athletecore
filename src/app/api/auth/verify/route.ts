import { db } from "@/lib/db";
import { startGym, startSession } from "@/lib/auth";
import { useToken } from "@/lib/tokens";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const gymId = await useToken(String(body?.token ?? ""), "verify");
  if (!gymId) return Response.json({ error: "This link is invalid or has expired" }, { status: 400 });

  const { rows } = await db.query(
    "UPDATE gyms SET email_verified_at=now() WHERE id=$1 RETURNING name",
    [gymId]
  );
  await startGym(gymId);
  await startSession({ gymId, role: "admin", name: rows[0].name, managerId: null });
  return Response.json({ next: "/dashboard" });
}