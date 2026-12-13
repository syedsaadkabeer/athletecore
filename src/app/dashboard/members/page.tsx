import Link from "next/link";
import MemberList from "@/components/MemberList";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function MembersPage() {
  const { gymId } = await requireSession();
  const { rows } = await db.query(
    "SELECT id, member_no, full_name, phone, status FROM members WHERE gym_id=$1 ORDER BY full_name",
    [gymId]
  );

  return (
    <>
      <div className="mb-4 flex justify-between">
        <h1 className="text-2xl font-bold">Members</h1>
        <Link href="/dashboard/members/new" className="btn">Add member</Link>
      </div>
      <MemberList members={rows} />
    </>
  );
}