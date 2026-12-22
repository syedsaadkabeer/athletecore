"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { rs } from "@/lib/format";

type Service = { id: number; name: string; price: string };

export default function ServicesManager({ services }: { services: Service[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Service | null>(null);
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
    const url = editing ? `/api/services/${editing.id}` : "/api/services";
    if (await send(url, editing ? "PUT" : "POST", Object.fromEntries(new FormData(form)))) {
      form.reset();
      setEditing(null);
    }
  }

  return (
    <section className="card mt-4">
      <h2>Services</h2>
      <p className="mt-2 mb-6 max-w-2xl text-sm text-muted">
        Add the services your gym offers. A member’s monthly total is the sum of the services they choose.
        Price changes apply to future payments only.
      </p>

      <form key={editing?.id ?? "new"} onSubmit={save} className="mb-6 grid items-end gap-x-5 gap-y-4 sm:grid-cols-[1fr_1fr_auto]">
        <label>Service name <input className="field" name="name" defaultValue={editing?.name} required /></label>
        <label>Price (Rs) <input className="field" name="price" type="number" min="0.01" step="0.01" defaultValue={editing?.price} required /></label>
        <div className="flex flex-wrap gap-3">
          <button className="btn">{editing ? "Save" : "Add service"}</button>
          {editing && <button type="button" className="btn btn-line" onClick={() => setEditing(null)}>Cancel</button>}
        </div>
      </form>
      {error && <p role="alert" className="mb-4 text-red-700">{error}</p>}

      <ul className="rows border-t border-line pt-4">
        {services.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <strong className="font-semibold wrap-anywhere max-sm:w-full sm:mr-auto">{s.name}</strong>
            <span className="font-semibold max-sm:mr-auto">{rs(s.price)}</span>
            <div className="flex gap-2">
              <button className="btn btn-line btn-sm" onClick={() => setEditing(s)}>Edit</button>
              <button className="btn btn-danger btn-sm"
                onClick={() => confirm(`Delete ${s.name}? Members lose it from their plan. Past payments keep their record.`) && send(`/api/services/${s.id}`, "DELETE")}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
      {!services.length && <p className="text-muted">No services yet. Until you add one, every member pays the monthly fee above.</p>}
    </section>
  );
}
