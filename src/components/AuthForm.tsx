"use client";
import { useState, type FormEvent } from "react";

type Field = { name: string; label: string; type: string };

export default function AuthForm({ url, fields, button, extra }: {
  url: string; fields: Field[]; button: string; extra?: Record<string, string>;
}) {
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, ...extra }),
    });
    const result = await res.json();
    if (!res.ok) return setError(result.error);
    window.location.assign(result.next);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {fields.map((f) => (
        <label key={f.name}>
          {f.label}
          <input className="field" name={f.name} type={f.type} required />
        </label>
      ))}
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button className="btn mt-2 w-full">{button}</button>
    </form>
  );
}