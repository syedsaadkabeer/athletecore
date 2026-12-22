import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarCheck, Wallet } from "lucide-react";
import MemberActions from "@/components/MemberActions";
import { Avatar, PageHeader } from "@/components/ui";
import { requireSession } from "@/lib/auth";
import { decrypt } from "@/lib/crypto";
import { db } from "@/lib/db";
import { rs } from "@/lib/format";

export default async function MemberPage({ params }: { params: Promise<{ id: string }> }) {
  const { gymId, role } = await requireSession();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const { rows } = await db.query(
    `SELECT m.id, m.member_no, m.full_name, m.phone, COALESCE(m.address,'') AS address, m.nic_encrypted,
       COALESCE(to_char(m.date_of_birth,'YYYY-MM-DD'),'') AS date_of_birth,
       to_char(m.joined_on,'YYYY-MM-DD') AS joined_on, m.status, g.monthly_fee AS fee
     FROM members m JOIN gyms g ON g.id = m.gym_id
     WHERE m.id=$1 AND m.gym_id=$2`,
    [id, gymId]
  );
  if (!rows[0]) notFound();

  const all = await db.query(
    "SELECT id, name, price FROM services WHERE gym_id=$1 AND deleted_at IS NULL ORDER BY name",
    [gymId]
  );
  const mine = await db.query(
    `SELECT s.id, s.name, s.price FROM member_services ms JOIN services s ON s.id = ms.service_id
     WHERE ms.member_id=$1 AND ms.gym_id=$2 AND s.deleted_at IS NULL ORDER BY s.name`,
    [id, gymId]
  );

  const { nic_encrypted, ...rest } = rows[0];
  const member = { ...rest, nic: nic_encrypted ? decrypt(nic_encrypted) : "" };

  const usesServices = all.rows.length > 0;
  const total = mine.rows.reduce((sum, s) => sum + Number(s.price), 0);
  const fee = usesServices ? (mine.rows.length ? rs(total) : "Not set. Edit the member to choose services") : rs(member.fee);

  const details = [
    ["Phone", member.phone],
    ["Address", member.address],
    ["NIC", member.nic],
    ["Date of birth", member.date_of_birth],
    ["Joined", member.joined_on],
    ...(usesServices ? [["Services", mine.rows.map((s) => `${s.name} (${rs(s.price)})`).join(", ")]] : []),
    ["Monthly fee", fee],
  ];

  return (
    <>
      <PageHeader title={member.full_name} back={{ href: "/dashboard/members", label: "Members" }} />
      <section className="card">
        <div className="mb-6 flex flex-wrap items-center gap-4 border-b border-line pb-6">
          <Avatar name={member.full_name} id={member.id} />
          <p className="mr-auto"><span className="block text-sm text-muted">Membership number</span><strong className="text-lg font-semibold">#{member.member_no}</strong></p>
          <span className={`badge badge-${member.status}`}>{member.status}</span>
        </div>
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted">{label}</dt>
              <dd className={`mt-0.5 wrap-anywhere ${value ? "font-medium" : "text-muted"}`}>{value || "Not provided"}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={`/dashboard/members/${id}/payments`} className="btn"><Wallet size={18} aria-hidden="true" /> Check payment details</Link>
          <Link href={`/dashboard/members/${id}/attendance`} className="btn btn-line"><CalendarCheck size={18} aria-hidden="true" /> View attendance</Link>
        </div>
      </section>
      {role === "admin" && (
        <MemberActions member={member} services={all.rows} selected={mine.rows.map((s) => s.id)} />
      )}
    </>
  );
}
