import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { useToken } from "@/lib/tokens";

const schema = z.object({ token: z.string().min(1), password: z.string().min(8).max(72) });

export async function POST(request: Request) {
  const body = schema.safeParse(await request.json().catch(() => null));
  if (!body.success) return Response.json({ error: "Password must be 8+ characters" }, { status: 400 });

  const gymId = await useToken(body.data.token, "reset");
  if (!gymId) return Response.json({ error: "This link is invalid or has expired" }, { status: 400 });

  await db.query("UPDATE gyms SET password_hash=$1 WHERE id=$2", [await bcrypt.hash(body.data.password, 12), gymId]);
  return Response.json({ next: "/login?reset=1" });
}