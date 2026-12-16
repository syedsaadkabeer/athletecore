"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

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
    <div className="bg-white mt-6 p-6">
      <h2 className="font-bold">Services</h2>
      <p className="mb-4 text-sm text-[#77798f]">
        Add the services your gym offers. A member’s monthly total is the sum of the services they choose.
        Price changes apply to future payments only.
      </p>

      <form key={editing?.id ?? "new"} onSubmit={save} className="mb-4 grid gap-3 sm:grid-cols-3">
        <input className="field" name="name" placeholder="Service name" defaultValue={editing?.name} required />
        <input className="field" name="price" type="number" min="0.01" step="0.01" placeholder="Price (Rs)" defaultValue={editing?.price} required />
        <div className="flex gap-3">
          <button className="btn">{editing ? "Save" : "Add service"}</button>
          {editing && <button type="button" className="underline" onClick={() => setEditing(null)}>Cancel</button>}
        </div>
      </form>
      {error && <p className="mb-3 text-red-700">{error}</p>}

      <ul>
        {services.map((s) => (
          <li key={s.id} className="flex gap-4 border-b border-[#e9eaf2] py-3">
            <strong className="mr-auto">{s.name}</strong>
            <span>Rs {s.price}</span>
            <button className="underline" onClick={() => setEditing(s)}>Edit</button>
            <button className="text-red-700 underline"
              onClick={() => confirm(`Delete ${s.name}? Members lose it from their plan. Past payments keep their record.`) && send(`/api/services/${s.id}`, "DELETE")}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      {!services.length && <p className="text-[#77798f]">No services yet. Until you add one, every member pays the monthly fee above.</p>}
    </div>
  );
}