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

  const { nic_encrypted, ...rest } = rows[0];
  const member = { ...rest, nic: nic_encrypted ? decrypt(nic_encrypted) : "" };

  const details = [
    ["Membership number", member.member_no],
    ["Phone", member.phone],
    ["Address", member.address],
    ["NIC", member.nic],
    ["Date of birth", member.date_of_birth],
    ["Joined", member.joined_on],
    ["Monthly fee", `Rs ${member.fee}`],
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
      {role === "admin" && <MemberActions member={member} />}
    </>
  );
}