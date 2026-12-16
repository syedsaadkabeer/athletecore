"use client";
import { useState } from "react";
import MemberForm, { type MemberValues, type ServiceOption } from "@/components/MemberForm";

export default function MemberActions({ member, services, selected }: {
  member: MemberValues; services: ServiceOption[]; selected: number[];
}) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    if (!confirm(`Delete ${member.full_name}?`)) return;
    const res = await fetch(`/api/members/${member.id}`, { method: "DELETE" });
    if (!res.ok) return setError((await res.json()).error);
    window.location.assign("/dashboard/members");
  }

  return (
    <div className="mt-6">
      <div className="mb-3 flex gap-4">
        <button className="btn" onClick={() => setEditing(!editing)}>{editing ? "Cancel" : "Edit"}</button>
        <button className="text-red-700 underline" onClick={remove}>Delete</button>
      </div>
      {error && <p className="mb-3 text-red-700">{error}</p>}
      {editing && <MemberForm member={member} services={services} selected={selected} />}
    </div>
  );
}