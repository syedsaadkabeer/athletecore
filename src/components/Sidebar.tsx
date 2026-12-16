"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartColumn, ClipboardCheck, History, LayoutDashboard, Settings, UserCog, Users } from "lucide-react";
import LogoutButton from "@/components/LogoutButton";

const links = [
  { href: "/dashboard", label: "Overview", Icon: LayoutDashboard, adminOnly: false },
  { href: "/dashboard/attendance", label: "Mark attendance", Icon: ClipboardCheck, adminOnly: false },
  { href: "/dashboard/members", label: "Members", Icon: Users, adminOnly: false },
  { href: "/dashboard/managers", label: "Managers", Icon: UserCog, adminOnly: true },
  { href: "/dashboard/analytics", label: "Analytics", Icon: ChartColumn, adminOnly: true },
  { href: "/dashboard/activity", label: "Activity log", Icon: History, adminOnly: true },
  { href: "/dashboard/settings", label: "Settings", Icon: Settings, adminOnly: true },
];

export default function Sidebar({ name, role }: { name: string; role: string }) {
  const path = usePathname();

  return (
    <aside className="side">
      <Image src="/logo.png" alt="AthleteCore" width={795} height={160} priority />
      <nav>
        {links
          .filter((l) => !l.adminOnly || role === "admin")
          .map(({ href, label, Icon }) => {
            const active = href === "/dashboard" ? path === href : path.startsWith(href);
            return (
              <Link key={href} href={href} className={active ? "active" : ""}>
                <Icon size={18} /> {label}
              </Link>
            );
          })}
      </nav>
      <div className="profile">
        <p className="font-bold text-white">{name}</p>
        <p className="mb-3 capitalize">{role}</p>
        <LogoutButton />
      </div>
    </aside>
  );
}