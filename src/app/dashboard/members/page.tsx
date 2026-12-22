import Link from "next/link";
import { Plus } from "lucide-react";
import MemberList from "@/components/MemberList";
import { PageHeader } from "@/components/ui";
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
      <PageHeader title="Members">
        <Link href="/dashboard/members/new" className="btn"><Plus size={18} aria-hidden="true" /> Add member</Link>
      </PageHeader>
      <MemberList members={rows} />
    </>
  );
}
