import { readFile } from "fs/promises";
import path from "path";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { proofDir } from "@/lib/proof";

const types: Record<string, string> = { ".jpg": "image/jpeg", ".png": "image/png", ".pdf": "application/pdf" };

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  const id = Number((await params).id);
  if (!session || !Number.isInteger(id)) return new Response("Not found", { status: 404 });

  const { rows } = await db.query("SELECT proof_file FROM payments WHERE id=$1 AND gym_id=$2", [id, session.gymId]);
  const name = rows[0]?.proof_file;
  const data = name ? await readFile(path.join(proofDir, path.basename(name))).catch(() => null) : null;
  if (!data) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": types[path.extname(name)],
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}