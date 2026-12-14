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
    <div className="mb-6 space-y-3">
      <div className="flex gap-4">
        <button className="btn" onClick={() => send(url, "POST")}>Mark present today</button>
        {isAdmin && <button className="underline" onClick={() => send(url, "DELETE")}>Undo today</button>}
      </div>
      {isAdmin && (
        <div className="flex flex-wrap items-center gap-3">
          <input type="date" className="border p-1" value={day} onChange={(e) => setDay(e.target.value)} aria-label="Gym closed date" />
          <button className="underline" disabled={!day} onClick={() => send("/api/closed-days", "POST", { day, closed: true })}>Mark gym closed</button>
          <button className="underline" disabled={!day} onClick={() => send("/api/closed-days", "POST", { day, closed: false })}>Reopen</button>
        </div>
      )}
      {error && <p className="text-red-700">{error}</p>}
    </div>
  );
}