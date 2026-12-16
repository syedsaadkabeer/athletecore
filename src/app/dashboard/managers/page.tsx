import { redirect } from "next/navigation";
import ManagersManager from "@/components/ManagersManager";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function ManagersPage() {
  const session = await requireSession();
  if (session.role !== "admin") redirect("/dashboard");

  const managers = await db.query(
    "SELECT id, name, username FROM managers WHERE gym_id=$1 AND deleted_at IS NULL ORDER BY name",
    [session.gymId]
  );
  return <ManagersManager managers={managers.rows} />;
}