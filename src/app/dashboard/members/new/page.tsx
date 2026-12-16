import MemberForm from "@/components/MemberForm";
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
      <h1 className="mb-4 text-2xl font-bold">Add member</h1>
      <MemberForm services={rows} selected={[]} />
    </>
  );
}