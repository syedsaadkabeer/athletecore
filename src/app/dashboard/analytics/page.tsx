import { redirect } from "next/navigation";
import { Bar, StatCard } from "@/components/ui";
import { CalendarCheck, UserPlus, Wallet } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AnalyticsPage() {
  const { gymId, role } = await requireSession();
  if (role !== "admin") redirect("/dashboard");

  const { rows } = await db.query(
    `WITH months AS (
       SELECT generate_series(
         date_trunc('month', CURRENT_DATE) - interval '11 months',
         date_trunc('month', CURRENT_DATE), interval '1 month')::date AS m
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
  const total = Number((await db.query("SELECT COUNT(*) FROM members WHERE gym_id=$1", [gymId])).rows[0].count);
  const months = rows.map((r) => ({ label: r.label, revenue: Number(r.revenue), joined: Number(r.joined), active: Number(r.active) }));
  const best = Math.max(...months.map((m) => m.revenue), 1);
  const now = months[0];

  return (
    <>
      <h1 className="mb-6 text-2xl">Analytics</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Revenue this month" value={`Rs ${now.revenue}`} tone="amber" Icon={Wallet} />
        <StatCard label="Active members (21+ days)" value={now.active} tone="green" Icon={CalendarCheck} />
        <StatCard label="New members" value={now.joined} tone="purple" Icon={UserPlus} />
      </div>

      <div className="bg-white mt-6 p-6">
        <h2 className="mb-4 font-bold">Last 12 months</h2>
        {months.map((m) => (
          <div key={m.label} className="mb-6 border-b border-[#e9eaf2] pb-2">
            <p className="mb-2 font-semibold">{m.label}</p>
            <Bar label="Revenue received" value={`Rs ${m.revenue}`} percent={(m.revenue / best) * 100} tone="purple" />
            <Bar label="Active members" value={`${m.active} of ${total}`} percent={total ? (m.active / total) * 100 : 0} tone="green" />
            <p className="mb-2 text-sm text-[#77798f]">New members: <strong>{m.joined}</strong></p>
          </div>
        ))}
      </div>
    </>
  );
}