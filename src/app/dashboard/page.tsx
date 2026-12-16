import { CalendarCheck, UserPlus, Users, Wallet } from "lucide-react";
import { Bar, StatCard } from "@/components/ui";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";

const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

export default async function Overview() {
  const { gymId, role } = await requireSession();
  const gymName = (await db.query("SELECT name FROM gyms WHERE id=$1", [gymId])).rows[0].name;

  const { rows } = await db.query(
    `SELECT
       COUNT(*) FILTER (WHERE status='active') AS active,
       COUNT(*) FILTER (WHERE status='active' AND EXISTS (
         SELECT 1 FROM payments p WHERE p.member_id=m.id
         AND p.billing_month=date_trunc('month', CURRENT_DATE)::date)) AS paid,
       COUNT(*) FILTER (WHERE date_trunc('month', joined_on)=date_trunc('month', CURRENT_DATE)) AS new_members,
       (SELECT COUNT(*) FROM attendance WHERE gym_id=$1 AND day=CURRENT_DATE) AS present,
       (SELECT COALESCE(SUM(amount),0) FROM payments WHERE gym_id=$1
         AND date_trunc('month', paid_on)=date_trunc('month', CURRENT_DATE)) AS revenue
     FROM members m WHERE gym_id=$1`,
    [gymId]
  );
  const r = Object.fromEntries(Object.entries(rows[0]).map(([k, v]) => [k, Number(v)]));

  return (
    <>
      <h1 className="text-2xl">{gymName}</h1>
      <p className="mb-6 text-[#77798f]">Overview</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active members" value={r.active} tone="purple" Icon={Users} />
        <StatCard label="Present today" value={r.present} hint="Checked in" tone="green" Icon={CalendarCheck} />
        {role === "admin"
          ? <StatCard label="Revenue this month" value={`Rs ${r.revenue}`} tone="amber" Icon={Wallet} />
          : <StatCard label="Fees paid this month" value={r.paid} tone="amber" Icon={Wallet} />}
        <StatCard label="New this month" value={r.new_members} tone="purple" Icon={UserPlus} />
      </div>

      <div className="bg-white mt-6 p-6">
        <h2 className="mb-4 font-bold">This month</h2>
        <Bar label="Fees paid" value={`${r.paid} of ${r.active}`} percent={pct(r.paid, r.active)} tone="green" />
        <Bar label="Present today" value={`${r.present} of ${r.active}`} percent={pct(r.present, r.active)} tone="purple" />
      </div>
    </>
  );
}