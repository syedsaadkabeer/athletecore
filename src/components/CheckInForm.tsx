"use client";
import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, Info, X } from "lucide-react";

type Result = { tone: "green" | "amber" | "red"; text: string };

const looks = {
  green: { box: "bg-lime text-ink", Icon: Check },
  amber: { box: "bg-white text-ink", Icon: Info },
  red: { box: "bg-[#ffe9e2] text-red-700", Icon: X },
};

export default function CheckInForm() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<Result | null>(null);
  const look = result && looks[result.tone];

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
    <form onSubmit={submit} className="panel p-6 sm:p-10">
      <label htmlFor="member-no" className="block text-2xl font-semibold tracking-[-.03em]">Enter your membership number</label>
      <div className="mt-5 flex flex-wrap gap-3">
        <input id="member-no" ref={input} className="field h-16 min-w-0 flex-[1_1_14rem] rounded-full border-transparent bg-white px-7 text-2xl font-semibold text-ink"
          inputMode="numeric" autoFocus autoComplete="off" required />
        <button className="btn min-h-16 flex-[0_1_auto] px-9 text-lg max-sm:w-full">Mark present</button>
      </div>
      <div role="status">
        {result && look && (
          <p className={`mt-5 flex items-center gap-3 rounded-3xl px-6 py-4 text-lg font-semibold ${look.box}`}>
            <look.Icon size={22} className="flex-none" aria-hidden="true" /> {result.text}
          </p>
        )}
      </div>
    </form>
  );
}
