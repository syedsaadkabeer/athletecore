"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Member = { id: number; full_name: string; monthly_fee: string };
type Payment = { id: number; full_name: string; amount: string; month: string; paid: string };

export default function PaymentsManager({ members, payments }: { members: Member[]; payments: Payment[] }) {
  const router = useRouter();
  const [memberId, setMemberId] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const fee = members.find((m) => String(m.id) === memberId)?.monthly_fee;

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setError("");
    const res = await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    if (!res.ok) return setError((await res.json()).error);
    form.reset();
    setMemberId("");
    router.refresh();
  }

  const shown = payments.filter((p) => p.full_name.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Payments</h1>

      <form onSubmit={save} className="mb-6 grid gap-3 sm:grid-cols-2">
        <select className="field" name="member_id" value={memberId} onChange={(e) => setMemberId(e.target.value)} required>
          <option value="">Select member</option>
          {members.map((m) => <option key={m.id} value={m.id}>{m.full_name}</option>)}
        </select>
        <input key={memberId} className="field" name="amount" type="number" min="0.01" step="0.01" placeholder="Amount" defaultValue={fee} required />
        <input className="field" name="billing_month" type="month" aria-label="Fee month" required />
        <button className="btn">Record payment</button>
      </form>

      {error && <p className="mb-4 text-red-700">{error}</p>}
      <input className="field mb-3" placeholder="Search history by member" value={search} onChange={(e) => setSearch(e.target.value)} />

      <div className="overflow-x-auto">
        <table className="w-full bg-white text-left">
          <thead>
            <tr className="border-b-2"><th className="p-2">Member</th><th>Fee month</th><th>Amount</th><th>Paid on</th></tr>
          </thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p.id} className="border-b">
                <td className="p-2">{p.full_name}</td><td>{p.month}</td><td>Rs {p.amount}</td><td>{p.paid}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}