import Link from "next/link";
import { notFound } from "next/navigation";
import PaymentMonths from "@/components/PaymentMonths";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function PaymentsPage({ params }: { params: Promise<{ id: string }> }) {
  const { gymId, role } = await requireSession();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const member = await db.query(
    `SELECT m.full_name, g.monthly_fee FROM members m JOIN gyms g ON g.id=m.gym_id
     WHERE m.id=$1 AND m.gym_id=$2`,
    [id, gymId]
  );
  if (!member.rows[0]) notFound();

  const months = await db.query(
    `SELECT to_char(s.month,'YYYY-MM') AS month, to_char(s.month,'FMMonth YYYY') AS label,
       p.id, p.amount, p.proof_file IS NOT NULL AS has_proof
     FROM members m
     CROSS JOIN LATERAL generate_series(
       date_trunc('month', m.joined_on), date_trunc('month', CURRENT_DATE), interval '1 month') AS s(month)
     LEFT JOIN payments p ON p.member_id=m.id AND p.billing_month=s.month::date
     WHERE m.id=$1 AND m.gym_id=$2
     ORDER BY s.month DESC`,
    [id, gymId]
  );

  return (
    <>
      <Link href={`/dashboard/members/${id}`} className="underline">Back to member</Link>
      <h1 className="my-4 text-2xl font-bold">Payments: {member.rows[0].full_name}</h1>
      {Number(member.rows[0].monthly_fee) <= 0 && (
        <p className="mb-4 text-red-700">The monthly fee isn’t set yet. The admin can set it in Settings.</p>
      )}
      <PaymentMonths memberId={id} fee={member.rows[0].monthly_fee} months={months.rows} isAdmin={role === "admin"} />
    </>
  );
}