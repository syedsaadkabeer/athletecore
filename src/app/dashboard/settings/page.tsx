import { redirect } from "next/navigation";
import SettingsForms from "@/components/SettingsForms";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function SettingsPage() {
  const { gymId, role } = await requireSession();
  if (role !== "admin") redirect("/dashboard");

  const { rows } = await db.query("SELECT name, email FROM gyms WHERE id=$1", [gymId]);
  return (
    <>
      <h1 className="mb-6 text-2xl">Settings</h1>
      <SettingsForms name={rows[0].name} email={rows[0].email} />
    </>
  );
}