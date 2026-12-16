import type { PoolClient } from "pg";

type Check = { ok: true; ids: number[] } | { ok: false; error: string };

export async function checkServices(client: PoolClient, gymId: number, ids: number[]): Promise<Check> {
  const { rows } = await client.query("SELECT id FROM services WHERE gym_id=$1 AND deleted_at IS NULL", [gymId]);
  if (!rows.length) return { ok: true, ids: [] };

  const valid = new Set<number>(rows.map((r) => r.id));
  const chosen = [...new Set(ids)];
  if (!chosen.length) return { ok: false, error: "Choose at least one service" };
  if (chosen.some((id) => !valid.has(id))) return { ok: false, error: "One of those services is no longer available" };
  return { ok: true, ids: chosen };
}

export async function saveServices(client: PoolClient, gymId: number, memberId: number, ids: number[]) {
  await client.query("DELETE FROM member_services WHERE member_id=$1 AND gym_id=$2", [memberId, gymId]);
  if (ids.length) {
    await client.query(
      "INSERT INTO member_services (member_id, service_id, gym_id) SELECT $1, unnest($2::int[]), $3",
      [memberId, ids, gymId]
    );
  }
}