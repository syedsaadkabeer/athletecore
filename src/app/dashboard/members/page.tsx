import { redirect } from "next/navigation";
import MembersManager from "@/components/MembersManager";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function MembersPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const { rows } = await db.query(
    "SELECT id, full_name, phone, email, address, monthly_fee, status FROM members ORDER BY full_name"
  );
  return <MembersManager members={rows} canDelete={session.role === "admin"} />;
}