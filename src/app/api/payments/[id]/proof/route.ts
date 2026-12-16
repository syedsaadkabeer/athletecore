import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { readProof } from "@/lib/proof";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  const id = Number((await params).id);
  if (!session || !Number.isInteger(id)) return new Response("Not found", { status: 404 });

  const { rows } = await db.query("SELECT proof_file FROM payments WHERE id=$1 AND gym_id=$2", [id, session.gymId]);
  const proof = rows[0]?.proof_file ? await readProof(rows[0].proof_file) : null;
  if (!proof) return new Response("Not found", { status: 404 });

  return new Response(proof.body, {
    headers: {
      "Content-Type": proof.type,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}