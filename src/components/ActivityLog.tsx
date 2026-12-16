"use client";
import { useState } from "react";

type Log = { id: number; actor_name: string; action: string; time: string };

export default function ActivityLog({ logs }: { logs: Log[] }) {
  const [who, setWho] = useState("");
  const actors = [...new Set(logs.map((l) => l.actor_name))];
  const shown = logs.filter((l) => !who || l.actor_name === who);

  return (
    <>
      <select className="field mb-4 max-w-xs" value={who} onChange={(e) => setWho(e.target.value)} aria-label="Filter by person">
        <option value="">Everyone</option>
        {actors.map((a) => <option key={a}>{a}</option>)}
      </select>
      <ul className="bg-white">
        {shown.map((l) => (
          <li key={l.id} className="flex flex-wrap gap-3 border-b p-3">
            <strong>{l.actor_name}</strong>
            <span className="mr-auto">{l.action}</span>
            <span className="text-[#77798f]">{l.time}</span>
          </li>
        ))}
      </ul>
      {!shown.length && <p className="bg-white p-6 text-center text-[#77798f]">No activity yet.</p>}
    </>
  );
}