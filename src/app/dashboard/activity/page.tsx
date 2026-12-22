import { redirect } from "next/navigation";
import ActivityLog from "@/components/ActivityLog";
import { PageHeader } from "@/components/ui";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function ActivityPage() {
  const { gymId, role } = await requireSession();
  if (role !== "admin") redirect("/dashboard");

  const { rows } = await db.query(
    `SELECT id, actor_name, action, to_char(created_at, 'DD Mon YYYY, HH12:MI AM') AS time
     FROM activity_logs WHERE gym_id=$1 ORDER BY id DESC LIMIT 300`,
    [gymId]
  );
  return (
    <>
      <PageHeader title="Activity log" />
      <ActivityLog logs={rows} />
    </>
  );
}