"use client";
import Link from "next/link";
import { useState } from "react";

type Row = { id: number; member_no: number; full_name: string; phone: string; status: string };

export default function MemberList({ members }: { members: Row[] }) {
  const [search, setSearch] = useState("");
  const term = search.trim().toLowerCase();
  const shown = members.filter((m) => m.full_name.toLowerCase().includes(term) || m.phone.includes(term));

  return (
    <>
      <input className="field mb-3" placeholder="Search by full name or phone number"
        value={search} onChange={(e) => setSearch(e.target.value)} />
      <ul className="bg-white">
        {shown.map((m) => (
          <li key={m.id} className="border-b">
            <Link href={`/dashboard/members/${m.id}`} className="flex flex-wrap gap-4 p-3 hover:bg-gray-100">
              <span>#{m.member_no}</span>
              <strong className="mr-auto">{m.full_name}</strong>
              <span>{m.phone}</span>
              <span>{m.status}</span>
            </Link>
          </li>
        ))}
      </ul>
      {!shown.length && <p>No members found.</p>}
    </>
  );
}