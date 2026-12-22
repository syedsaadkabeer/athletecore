"use client";
import { useState } from "react";

type Log = { id: number; actor_name: string; action: string; time: string };

export default function ActivityLog({ logs }: { logs: Log[] }) {
  const [who, setWho] = useState("");
  const actors = [...new Set(logs.map((l) => l.actor_name))];
  const shown = logs.filter((l) => !who || l.actor_name === who);

  return (
    <section className="card">
      <label className="mb-6 block max-w-xs">Show activity by
        <select className="field" value={who} onChange={(e) => setWho(e.target.value)}>
          <option value="">Everyone</option>
          {actors.map((a) => <option key={a}>{a}</option>)}
        </select>
      </label>
      <ul className="rows">
        {shown.map((l) => (
          <li key={l.id} className="flex gap-4">
            <span className="mt-2 size-2 flex-none rounded-full bg-sky" aria-hidden="true" />
            <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <p className="min-w-0 wrap-anywhere"><strong className="font-semibold">{l.actor_name}</strong> {l.action}</p>
              <span className="text-sm whitespace-nowrap text-muted">{l.time}</span>
            </div>
          </li>
        ))}
      </ul>
      {!shown.length && <p className="empty">No activity yet.</p>}
    </section>
  );
}
