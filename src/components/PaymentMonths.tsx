"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Month = { month: string; label: string; id: number | null; amount: string | null; has_proof: boolean };

const accept = "image/jpeg,image/png,application/pdf";

export default function PaymentMonths({ memberId, fee, months, isAdmin }: {
  memberId: number; fee: string; months: Month[]; isAdmin: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const url = `/api/members/${memberId}/payments`;

  async function send(address: string, method: string, body?: FormData) {
    setError("");
    const res = await fetch(address, { method, body });
    if (!res.ok) return setError((await res.json()).error);
    router.refresh();
  }

  function submit(e: FormEvent<HTMLFormElement>, method: string) {
    e.preventDefault();
    send(url, method, new FormData(e.currentTarget));
  }

  return (
    <>
      {error && <p className="mb-3 text-red-700">{error}</p>}
      <ul className="bg-white">
        {months.map((m) => (
          <li key={m.month} className="flex flex-wrap items-center gap-3 border-b p-3">
            <strong className="w-36">{m.label}</strong>
            {m.id ? (
              <>
                <span className="font-semibold text-green-700">Paid Rs {m.amount}</span>
                {m.has_proof && <a className="underline" href={`/api/payments/${m.id}/proof`} target="_blank">View proof</a>}
                {isAdmin && (
                  <>
                    <form onSubmit={(e) => submit(e, "PUT")} className="flex gap-2">
                      <input type="hidden" name="month" value={m.month} />
                      <input type="file" name="proof" accept={accept} required aria-label="Proof file" />
                      <button className="underline">{m.has_proof ? "Replace" : "Upload"}</button>
                    </form>
                    {m.has_proof && (
                      <button className="underline" onClick={() => confirm("Delete this proof?") && send(`${url}?month=${m.month}&proofOnly`, "DELETE")}>Delete proof</button>
                    )}
                    <button className="text-red-700 underline" onClick={() => confirm(`Mark ${m.label} unpaid? Its proof will be deleted.`) && send(`${url}?month=${m.month}`, "DELETE")}>Mark unpaid</button>
                  </>
                )}
              </>
            ) : (
              <>
                <span className="font-semibold text-red-700">Unpaid</span>
                <form onSubmit={(e) => submit(e, "POST")} className="flex flex-wrap items-center gap-2">
                  <input type="hidden" name="month" value={m.month} />
                  <input className="border p-1" type="number" name="amount" defaultValue={fee} min="0.01" step="0.01" required aria-label="Amount" />
                  <input type="file" name="proof" accept={accept} aria-label="Proof (optional)" />
                  <button className="btn">Mark paid</button>
                </form>
              </>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}