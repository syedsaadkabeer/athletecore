import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function Overview() {
  if (!(await getSession())) redirect("/login");

  const { rows } = await db.query(`
    SELECT
      (SELECT COUNT(*) FROM members WHERE status = 'active') AS active,
      (SELECT COALESCE(SUM(amount), 0) FROM payments
        WHERE date_trunc('month', paid_on) = date_trunc('month', CURRENT_DATE)) AS collected
  `);

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Overview</h1>
      <p>Active members: <strong>{rows[0].active}</strong></p>
      <p>Collected this month: <strong>Rs {rows[0].collected}</strong></p>
    </>
  );
}