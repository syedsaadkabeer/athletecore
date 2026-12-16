"use client";
import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Result = { tone: "green" | "amber" | "red"; text: string };

const colours = { green: "bg-[#e3f6ee] text-[#12855a]", amber: "bg-[#fef3dc] text-[#b45309]", red: "bg-[#fde8e8] text-[#c73e3e]" };

export default function CheckInForm() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<Result | null>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const member_no = input.current?.value.trim() ?? "";
    if (!member_no) return;

    const res = await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ member_no }),
    });
    const data = await res.json();

    if (!res.ok) setResult({ tone: "red", text: data.error });
    else if (data.already) setResult({ tone: "amber", text: `${data.name} is already marked present today` });
    else setResult({ tone: "green", text: `Welcome, ${data.name}. Marked present (P)` });

    if (input.current) input.current.value = "";
    input.current?.focus();
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="bg-white mb-6 space-y-4 p-6">
      <label className="block text-lg">Enter your membership number
        <input ref={input} className="field mt-2 text-2xl" inputMode="numeric" autoFocus autoComplete="off" required />
      </label>
      <button className="btn">Mark present</button>
      {result && <p className={`rounded-xl p-4 text-lg font-bold ${colours[result.tone]}`} role="status">{result.text}</p>}
    </form>
  );
}