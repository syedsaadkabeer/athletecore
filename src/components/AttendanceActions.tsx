"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AttendanceActions({ memberId, isAdmin }: { memberId: number; isAdmin: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [day, setDay] = useState("");
  const url = `/api/members/${memberId}/attendance`;

  async function send(address: string, method: string, body?: object) {
    setError("");
    const res = await fetch(address, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
    if (!res.ok) return setError((await res.json()).error);
    router.refresh();
  }

  return (
    <section className="card">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div className="flex flex-wrap gap-3">
          <button className="btn" onClick={() => send(url, "POST")}>Mark present today</button>
          {isAdmin && <button className="btn btn-line" onClick={() => send(url, "DELETE")}>Undo today</button>}
        </div>
        {isAdmin && (
          <div className="flex flex-wrap items-end gap-3">
            <label>Gym closed date
              <input type="date" className="field" value={day} onChange={(e) => setDay(e.target.value)} />
            </label>
            <button className="btn btn-line" disabled={!day} onClick={() => send("/api/closed-days", "POST", { day, closed: true })}>Mark gym closed</button>
            <button className="btn btn-line" disabled={!day} onClick={() => send("/api/closed-days", "POST", { day, closed: false })}>Reopen</button>
          </div>
        )}
      </div>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
    </section>
  );
}
