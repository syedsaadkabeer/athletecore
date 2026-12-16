"use client";
import Link from "next/link";
import { useState } from "react";

type Row = { id: number; member_no: number; full_name: string; phone: string; status: string };

export default function MemberList({ members }: { members: Row[] }) {
  const [search, setSearch] = useState("");
  const term = search.trim().toLowerCase().replace(/^#/, "");
  const shown = members.filter(
    (m) => m.full_name.toLowerCase().includes(term) || m.phone.includes(term) || String(m.member_no) === term
  );

  return (
    <>
      <input className="field mb-3" placeholder="Search by name, phone or membership number"
        value={search} onChange={(e) => setSearch(e.target.value)} />
      <ul className="bg-white">
        {shown.map((m) => (
          <li key={m.id} className="border-b">
            <Link href={`/dashboard/members/${m.id}`} className="flex flex-wrap items-center gap-4 p-3">
              <span className="avatar">{m.full_name[0]}</span>
              <strong className="mr-auto">
                {m.full_name} <span className="font-normal text-[#77798f]">#{m.member_no}</span>
              </strong>
              <span>{m.phone}</span>
              <span className={`badge badge-${m.status}`}>{m.status}</span>
            </Link>
          </li>
        ))}
      </ul>
      {!shown.length && <p className="bg-white p-6 text-center text-[#77798f]">No members found.</p>}
    </>
  );
}