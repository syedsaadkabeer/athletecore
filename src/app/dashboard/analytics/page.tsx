import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AnalyticsPage() {
  const { gymId, role } = await requireSession();
  if (role !== "admin") redirect("/dashboard");

  const { rows } = await db.query(
    `WITH months AS (
       SELECT generate_series(
         date_trunc('month', CURRENT_DATE) - interval '11 months',
         date_trunc('month', CURRENT_DATE),
         interval '1 month')::date AS m
     )
     SELECT to_char(m,'FMMonth YYYY') AS label,
       (SELECT COALESCE(SUM(amount),0) FROM payments
         WHERE gym_id=$1 AND date_trunc('month',paid_on)=m) AS revenue,
       (SELECT COUNT(*) FROM members
         WHERE gym_id=$1 AND date_trunc('month',joined_on)=m) AS joined,
       (SELECT COUNT(*) FROM (
         SELECT member_id FROM attendance
         WHERE gym_id=$1 AND date_trunc('month',day)=m
         GROUP BY member_id HAVING COUNT(*) > 20) AS a) AS active
     FROM months ORDER BY m DESC`,
    [gymId]
  );

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Analytics</h1>
      <div className="overflow-x-auto">
        <table className="w-full bg-white text-left">
          <thead>
            <tr className="border-b-2">
              <th className="p-2">Month</th>
              <th>Revenue received</th>
              <th>New members</th>
              <th>Active (21+ days)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-b">
                <td className="p-2">{r.label}</td>
                <td>Rs {r.revenue}</td>
                <td>{r.joined}</td>
                <td>{r.active}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}