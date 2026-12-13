import LogoutButton from "@/components/LogoutButton";
import { requireSession } from "@/lib/auth";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();

  return (
    <>
      <header className="flex flex-wrap gap-6 bg-[#1c2024] px-6 py-4 text-white">
        <strong>AthleteCore</strong>
        <span className="ml-auto">{session.name} ({session.role})</span>
        <LogoutButton />
      </header>
      <main className="mx-auto max-w-4xl p-6">{children}</main>
    </>
  );
}