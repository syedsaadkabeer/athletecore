import Link from "next/link";
import { notFound } from "next/navigation";
import MemberActions from "@/components/MemberActions";
import { requireSession } from "@/lib/auth";
import { decrypt } from "@/lib/crypto";
import { db } from "@/lib/db";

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
  const fee = usesServices ? (mine.rows.length ? `Rs ${total}` : "Not set. Edit the member to choose services") : `Rs ${member.fee}`;

  const details = [
    ["Membership number", member.member_no],
    ["Phone", member.phone],
    ["Address", member.address],
    ["NIC", member.nic],
    ["Date of birth", member.date_of_birth],
    ["Joined", member.joined_on],
    ...(usesServices ? [["Services", mine.rows.map((s) => `${s.name} (Rs ${s.price})`).join(", ")]] : []),
    ["Monthly fee", fee],
    ["Status", member.status],
  ];

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">{member.full_name}</h1>
      <dl className="grid grid-cols-2 gap-2 bg-white p-4">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-gray-500">{label}</dt>
            <dd>{value || "Not provided"}</dd>
          </div>
        ))}
      </dl>
      <Link href={`/dashboard/members/${id}/payments`} className="btn mt-4 inline-block">
        Check payment details
      </Link>
      <Link href={`/dashboard/members/${id}/attendance`} className="btn mt-4 ml-3 inline-block">
        View attendance
      </Link>
      {role === "admin" && (
        <MemberActions member={member} services={all.rows} selected={mine.rows.map((s) => s.id)} />
      )}
    </>
  );
}