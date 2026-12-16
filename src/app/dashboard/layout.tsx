import Sidebar from "@/components/Sidebar";
import { requireSession } from "@/lib/auth";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();

  return (
    <div className="shell">
      <Sidebar name={session.name} role={session.role} />
      <main className="content">{children}</main>
    </div>
  );
}