import { redirect } from "next/navigation";
import ServicesManager from "@/components/ServicesManager";
import SettingsForms from "@/components/SettingsForms";
import { PageHeader } from "@/components/ui";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function SettingsPage() {
  const { gymId, role } = await requireSession();
  if (role !== "admin") redirect("/dashboard");

  const gym = await db.query("SELECT name, email, monthly_fee FROM gyms WHERE id=$1", [gymId]);
  const services = await db.query(
    "SELECT id, name, price FROM services WHERE gym_id=$1 AND deleted_at IS NULL ORDER BY name",
    [gymId]
  );

  return (
    <>
      <PageHeader title="Settings" />
      <SettingsForms name={gym.rows[0].name} email={gym.rows[0].email} fee={gym.rows[0].monthly_fee} />
      <ServicesManager services={services.rows} />
    </>
  );
}