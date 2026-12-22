import { notFound } from "next/navigation";
import PaymentMonths from "@/components/PaymentMonths";
import { PageHeader } from "@/components/ui";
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

  const services = await db.query(
    "SELECT id, name, price FROM services WHERE gym_id=$1 AND deleted_at IS NULL ORDER BY name",
    [gymId]
  );
  const mine = await db.query("SELECT service_id FROM member_services WHERE member_id=$1 AND gym_id=$2", [id, gymId]);

  const months = await db.query(
    `SELECT to_char(s.month,'YYYY-MM') AS month, to_char(s.month,'FMMonth YYYY') AS label,
       p.id, p.amount, p.proof_file IS NOT NULL AS has_proof,
       (SELECT string_agg(sv.name, ', ' ORDER BY sv.name) FROM payment_services ps
         JOIN services sv ON sv.id = ps.service_id WHERE ps.payment_id = p.id) AS services_text
     FROM members m
     CROSS JOIN LATERAL generate_series(
       date_trunc('month', m.joined_on), date_trunc('month', CURRENT_DATE), interval '1 month') AS s(month)
     LEFT JOIN payments p ON p.member_id=m.id AND p.billing_month=s.month::date
     WHERE m.id=$1 AND m.gym_id=$2
     ORDER BY s.month DESC`,
    [id, gymId]
  );

  const noPrice = !services.rows.length && Number(member.rows[0].monthly_fee) <= 0;

  return (
    <>
      <PageHeader title="Payments" note={member.rows[0].full_name} back={{ href: `/dashboard/members/${id}`, label: "Back to member" }} />
      {noPrice && <p className="mb-4 rounded-2xl bg-[#ffe9e2] px-5 py-4 text-red-700">The monthly fee isn’t set yet. The admin can set it in Settings.</p>}
      <PaymentMonths
        memberId={id}
        fee={member.rows[0].monthly_fee}
        services={services.rows}
        selected={mine.rows.map((r) => r.service_id)}
        months={months.rows}
        isAdmin={role === "admin"}
      />
    </>
  );
}