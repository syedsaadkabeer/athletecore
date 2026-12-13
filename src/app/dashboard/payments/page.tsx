import { redirect } from "next/navigation";
import PaymentsManager from "@/components/PaymentsManager";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function PaymentsPage() {
  if (!(await getSession())) redirect("/login");

  const members = await db.query("SELECT id, full_name, monthly_fee FROM members ORDER BY full_name");
  const payments = await db.query(`
    SELECT p.id, m.full_name, p.amount,
           to_char(p.billing_month, 'Mon YYYY') AS month,
           to_char(p.paid_on, 'DD Mon YYYY') AS paid
    FROM payments p JOIN members m ON m.id = p.member_id
    ORDER BY p.paid_on DESC, p.id DESC
  `);

  return <PaymentsManager members={members.rows} payments={payments.rows} />;
}