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
    <section className="card mt-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="mr-auto">{editing ? "Edit member" : "Manage member"}</h2>
        <button className="btn btn-line btn-sm" aria-expanded={editing} onClick={() => setEditing(!editing)}>{editing ? "Cancel" : "Edit"}</button>
        <button className="btn btn-danger btn-sm" onClick={remove}>Delete</button>
      </div>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      {editing && <div className="mt-6"><MemberForm member={member} services={services} selected={selected} /></div>}
    </section>
  );
}
