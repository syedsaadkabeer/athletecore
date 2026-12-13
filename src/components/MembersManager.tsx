"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export type Member = {
  id: number; full_name: string; phone: string; email: string | null;
  address: string | null; monthly_fee: string; status: "active" | "inactive";
};

export default function MembersManager({ members, canDelete }: { members: Member[]; canDelete: boolean }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Member | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  async function send(url: string, method: string, body?: object) {
    setError("");
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    });
    if (!res.ok) {
      setError((await res.json()).error);
      return false;
    }
    router.refresh();
    return true;
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const url = editing ? `/api/members/${editing.id}` : "/api/members";
    if (await send(url, editing ? "PUT" : "POST", data)) {
      form.reset();
      setEditing(null);
    }
  }

  const shown = members.filter((m) =>
    `${m.full_name} ${m.phone}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Members</h1>

      <form key={editing?.id ?? "new"} onSubmit={save} className="mb-6 grid gap-3 sm:grid-cols-2">
        <input className="field" name="full_name" placeholder="Full name" defaultValue={editing?.full_name} required />
        <input className="field" name="phone" placeholder="Phone" defaultValue={editing?.phone} required />
        <input className="field" name="email" type="email" placeholder="Email (optional)" defaultValue={editing?.email ?? ""} />
        <input className="field" name="address" placeholder="Address (optional)" defaultValue={editing?.address ?? ""} />
        <input className="field" name="monthly_fee" type="number" min="0" step="0.01" placeholder="Monthly fee" defaultValue={editing?.monthly_fee} required />
        <select className="field" name="status" defaultValue={editing?.status ?? "active"}>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <button className="btn">{editing ? "Save changes" : "Add member"}</button>
        {editing && <button type="button" className="underline" onClick={() => setEditing(null)}>Cancel</button>}
      </form>

      {error && <p className="mb-4 text-red-700">{error}</p>}
      <input className="field mb-3" placeholder="Search by name or phone" value={search} onChange={(e) => setSearch(e.target.value)} />

      <div className="overflow-x-auto">
        <table className="w-full bg-white text-left">
          <thead>
            <tr className="border-b-2">
              <th className="p-2">Name</th><th>Phone</th><th>Fee</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((m) => (
              <tr key={m.id} className="border-b">
                <td className="p-2">{m.full_name}</td>
                <td>{m.phone}</td>
                <td>Rs {m.monthly_fee}</td>
                <td>{m.status}</td>
                <td className="space-x-3">
                  <button className="underline" onClick={() => setEditing(m)}>Edit</button>
                  {canDelete && (
                    <button className="text-red-700 underline" onClick={() => confirm(`Delete ${m.full_name}?`) && send(`/api/members/${m.id}`, "DELETE")}>
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}