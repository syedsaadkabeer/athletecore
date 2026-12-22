"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { ChartColumn, ClipboardCheck, History, LayoutDashboard, Menu, Settings, UserCog, Users, X } from "lucide-react";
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
  const [open, setOpen] = useState(false);

  return (
    <aside className="side" data-open={open}>
      <div className="side-top">
        <span className="side-logo"><Image src="/logo-light.png" alt="AthleteCore" width={795} height={160} preload /></span>
        <button type="button" className="side-toggle" aria-label="Menu" aria-expanded={open} aria-controls="side-menu" onClick={() => setOpen(!open)}>
          {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>
      <div id="side-menu" className="side-menu">
        <div>
          <nav aria-label="Dashboard" onClick={() => setOpen(false)}>
            {links
              .filter((l) => !l.adminOnly || role === "admin")
              .map(({ href, label, Icon }) => {
                const active = href === "/dashboard" ? path === href : path.startsWith(href);
                return (
                  <Link key={href} href={href} className={active ? "active" : ""} aria-current={active ? "page" : undefined}>
                    <Icon size={19} aria-hidden="true" /> {label}
                  </Link>
                );
              })}
          </nav>
          <div className="profile">
            <p className="font-semibold text-white wrap-anywhere">{name}</p>
            <p className="mb-3 capitalize">{role}</p>
            <LogoutButton />
          </div>
        </div>
      </div>
    </aside>
  );
}
