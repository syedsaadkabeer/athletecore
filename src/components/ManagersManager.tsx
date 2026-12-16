"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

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

      <ul className="bg-white">
        {managers.map((m) => (
          <li key={m.id} className="flex gap-4 border-b p-3">
            <span className="mr-auto">{m.name} (@{m.username})</span>
            <button className="underline" onClick={() => setEditing(m)}>Edit</button>
            <button className="text-red-700 underline" onClick={() => confirm(`Delete ${m.name}?`) && send(`/api/managers/${m.id}`, "DELETE")}>Delete</button>
          </li>
        ))}
      </ul>
      {!managers.length && <p className="bg-white p-6 text-center text-[#77798f]">No managers yet.</p>}
    </>
  );
}