"use client";
import Link from "next/link";
import { useState } from "react";
import { Search } from "lucide-react";
import { Avatar } from "@/components/ui";

type Row = { id: number; member_no: number; full_name: string; phone: string; status: string };

export default function MemberList({ members }: { members: Row[] }) {
  const [search, setSearch] = useState("");
  const term = search.trim().toLowerCase().replace(/^#/, "");
  const shown = members.filter(
    (m) => m.full_name.toLowerCase().includes(term) || m.phone.includes(term) || String(m.member_no) === term
  );

  return (
    <section className="card">
      <div className="relative mb-3">
        <Search size={18} className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input className="field rounded-full pl-12" placeholder="Search name, phone or number" aria-label="Search members by name, phone or membership number"
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <ul>
        {shown.map((m) => (
          <li key={m.id} className="border-line not-first:border-t">
            <Link href={`/dashboard/members/${m.id}`} className="-mx-3 my-1 flex items-center gap-4 rounded-2xl px-3 py-3 transition-colors hover:bg-tint">
              <Avatar name={m.full_name} id={m.id} />
              <span className="mr-auto grid min-w-0 gap-x-6 sm:flex sm:flex-1 sm:items-center">
                <span className="wrap-anywhere sm:mr-auto"><strong className="font-semibold">{m.full_name}</strong> <span className="text-sm text-muted">#{m.member_no}</span></span>
                <span className="text-sm text-muted">{m.phone}</span>
              </span>
              <span className={`badge min-w-20 justify-center badge-${m.status}`}>{m.status}</span>
            </Link>
          </li>
        ))}
      </ul>
      {!shown.length && <p className="empty">No members found.</p>}
    </section>
  );
}
