import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function Overview() {
  const { gymId } = await requireSession();
  const { rows } = await db.query(
    "SELECT COUNT(*) AS total FROM members WHERE gym_id=$1 AND status='active'",
    [gymId]
  );

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Overview</h1>
      <p>Active members: <strong>{rows[0].total}</strong></p>
    </>
  );
}