import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <>
      <header className="flex flex-wrap gap-6 bg-[#1c2024] px-6 py-4 text-white">
        <strong>AthleteCore</strong>
        <Link href="/dashboard">Overview</Link>
        <Link href="/dashboard/members">Members</Link>
        <Link href="/dashboard/payments">Payments</Link>
        <span className="ml-auto">{session.name} ({session.role})</span>
        <LogoutButton />
      </header>
      <main className="mx-auto max-w-4xl p-6">{children}</main>
    </>
  );
}