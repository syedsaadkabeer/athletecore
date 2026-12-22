import MemberForm from "@/components/MemberForm";
import { PageHeader } from "@/components/ui";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function NewMemberPage() {
  const { gymId } = await requireSession();
  const { rows } = await db.query(
    "SELECT id, name, price FROM services WHERE gym_id=$1 AND deleted_at IS NULL ORDER BY name",
    [gymId]
  );
  return (
    <>
      <PageHeader title="Add member" back={{ href: "/dashboard/members", label: "Members" }} />
      <section className="card"><MemberForm services={rows} selected={[]} /></section>
    </>
  );
}