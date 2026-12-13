"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Manager = { id: number; name: string; username: string };
type Log = { id: number; actor_name: string; action: string; time: string };

export default function ManagersManager({ managers, logs }: { managers: Manager[]; logs: Log[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Manager | null>(null);
  const [error, setError] = useState("");
  const [who, setWho] = useState("");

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

  const actors = [...new Set(logs.map((l) => l.actor_name))];

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Managers</h1>

      <form key={editing?.id ?? "new"} onSubmit={save} className="mb-4 grid gap-3 sm:grid-cols-3">
        <input className="field" name="name" placeholder="Name" defaultValue={editing?.name} required />
        <input className="field" name="username" placeholder="Username" defaultValue={editing?.username} required />
        <input className="field" name="password" type="password" autoComplete="new-password"
          placeholder={editing ? "New password (optional)" : "Password"} required={!editing} />
        <button className="btn">{editing ? "Save changes" : "Add manager"}</button>
        {editing && <button type="button" className="underline" onClick={() => setEditing(null)}>Cancel</button>}
      </form>
      {error && <p className="mb-4 text-red-700">{error}</p>}

      <ul className="mb-8 bg-white">
        {managers.map((m) => (
          <li key={m.id} className="flex gap-4 border-b p-2">
            <span className="mr-auto">{m.name} (@{m.username})</span>
            <button className="underline" onClick={() => setEditing(m)}>Edit</button>
            <button className="text-red-700 underline" onClick={() => confirm(`Delete ${m.name}?`) && send(`/api/managers/${m.id}`, "DELETE")}>Delete</button>
          </li>
        ))}
      </ul>

      <h2 className="mb-2 text-xl font-bold">Activity log</h2>
      <select className="field mb-3" value={who} onChange={(e) => setWho(e.target.value)} aria-label="Filter by person">
        <option value="">Everyone</option>
        {actors.map((a) => <option key={a}>{a}</option>)}
      </select>
      <ul className="bg-white">
        {logs.filter((l) => !who || l.actor_name === who).map((l) => (
          <li key={l.id} className="border-b p-2">
            <strong>{l.actor_name}</strong>: {l.action} <span className="text-gray-500">{l.time}</span>
          </li>
        ))}
      </ul>
    </>
  );
}