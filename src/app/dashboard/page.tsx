import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarCheck, UserPlus, Users, Wallet } from "lucide-react";
import { Bar, StatCard } from "@/components/ui";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { rs } from "@/lib/format";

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
      <section className="panel panel-shade p-6 sm:p-10">
        <Image src="/landing/gym.jpg" alt="" fill preload sizes="(max-width: 900px) 100vw, 1180px" className="panel-photo" />
        <p className="eyebrow">Overview</p>
        <h1 className="mt-4 max-w-2xl text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.05] tracking-[-.045em] wrap-anywhere">{gymName}</h1>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/dashboard/attendance" className="btn">Mark attendance <ArrowRight size={18} aria-hidden="true" /></Link>
          <Link href="/dashboard/members/new" className="btn btn-glass">Add member</Link>
        </div>
      </section>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active members" value={r.active} Icon={Users} />
        <StatCard label="Checked in today" value={r.present} tone="lime" Icon={CalendarCheck} />
        {role === "admin"
          ? <StatCard label="Revenue this month" value={rs(r.revenue)} tone="ink" Icon={Wallet} />
          : <StatCard label="Fees paid this month" value={r.paid} tone="ink" Icon={Wallet} />}
        <StatCard label="New this month" value={r.new_members} Icon={UserPlus} />
      </div>

      <section className="card mt-4">
        <h2 className="mb-6">This month</h2>
        <div className="grid gap-x-12 gap-y-6 md:grid-cols-2">
          <Bar label="Fees paid" value={`${r.paid} of ${r.active}`} percent={pct(r.paid, r.active)} />
          <Bar label="Present today" value={`${r.present} of ${r.active}`} percent={pct(r.present, r.active)} />
        </div>
      </section>
    </>
  );
}
