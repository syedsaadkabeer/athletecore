import { redirect } from "next/navigation";
import { Meter, PageHeader, StatCard } from "@/components/ui";
import { CalendarCheck, UserPlus, Wallet } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { rs } from "@/lib/format";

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
      <PageHeader title="Analytics" />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Revenue this month" value={rs(now.revenue)} tone="lime" Icon={Wallet} />
        <StatCard label="Active members (21+ days)" value={now.active} Icon={CalendarCheck} />
        <StatCard label="New members" value={now.joined} Icon={UserPlus} />
      </div>

      <section className="card mt-4 bg-ink text-white">
        <h2>Revenue received</h2>
        <p className="mt-1 mb-8 text-sm text-[#c3cad6]">Last 12 months. This month is in lime.</p>
        <ol className="columns">
          {[...months].reverse().map((m) => (
            <li key={m.label} tabIndex={0} aria-label={`${m.label}: ${rs(m.revenue)}`} className={m === now ? "now" : ""}>
              <span className="bar" style={{ height: `${(m.revenue / best) * 85}%` }}>
                <span className="tip"><strong>{rs(m.revenue)}</strong>{m.label}</span>
              </span>
              {m.label.slice(0, 3)}
            </li>
          ))}
        </ol>
      </section>

      <section className="card mt-4">
        <h2 className="mb-5">Month by month</h2>
        <table className="table">
          <thead><tr><th>Month</th><th>Revenue</th><th>Active members</th><th>New</th></tr></thead>
          <tbody>
            {months.map((m) => (
              <tr key={m.label}>
                <td className="font-medium">{m.label}</td>
                <td>{rs(m.revenue)}</td>
                <td>
                  <div className="flex items-center gap-4">
                    <span className="whitespace-nowrap sm:w-20">{m.active} of {total}</span>
                    <div className="flex-1 max-sm:hidden"><Meter percent={total ? (m.active / total) * 100 : 0} /></div>
                  </div>
                </td>
                <td>{m.joined}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
