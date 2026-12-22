"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Avatar, PageHeader } from "@/components/ui";

type Manager = { id: number; name: string; username: string };

export default function ManagersManager({ managers }: { managers: Manager[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Manager | null>(null);
  const [error, setError] = useState("");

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
    const url = editing ? `/api/managers/${editing.id}` : "/api/managers";
    if (await send(url, editing ? "PUT" : "POST", Object.fromEntries(new FormData(form)))) {
      form.reset();
      setEditing(null);
    }
  }

  return (
    <>
      <PageHeader title="Managers" />

      <section className="card">
        <h2 className="mb-5">{editing ? `Edit ${editing.name}` : "Add a manager"}</h2>
        <form key={editing?.id ?? "new"} onSubmit={save} className="grid gap-x-5 gap-y-4 sm:grid-cols-3">
          <label>Name <input className="field" name="name" defaultValue={editing?.name} required /></label>
          <label>Username <input className="field" name="username" defaultValue={editing?.username} required /></label>
          <label>{editing ? "New password (optional)" : "Password"}
            <input className="field" name="password" type="password" autoComplete="new-password" required={!editing} />
          </label>
          <div className="flex flex-wrap gap-3 sm:col-span-3">
            <button className="btn">{editing ? "Save changes" : "Add manager"}</button>
            {editing && <button type="button" className="btn btn-line" onClick={() => setEditing(null)}>Cancel</button>}
          </div>
        </form>
        {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      </section>

      <section className="card mt-4">
        <ul className="rows">
          {managers.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center gap-x-4 gap-y-3">
              <Avatar name={m.name} id={m.id} />
              <p className="mr-auto min-w-0 wrap-anywhere"><strong className="font-semibold">{m.name}</strong> <span className="block text-sm text-muted">@{m.username}</span></p>
              <div className="flex gap-2">
                <button className="btn btn-line btn-sm" onClick={() => setEditing(m)}>Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => confirm(`Delete ${m.name}?`) && send(`/api/managers/${m.id}`, "DELETE")}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
        {!managers.length && <p className="empty">No managers yet.</p>}
      </section>
    </>
  );
}
