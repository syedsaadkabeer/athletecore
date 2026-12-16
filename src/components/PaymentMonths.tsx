"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Month = {
  month: string; label: string; id: number | null; amount: string | null;
  has_proof: boolean; services_text: string | null;
};
type Service = { id: number; name: string; price: string };

const accept = "image/jpeg,image/png,application/pdf";

function UnpaidForm({ month, fee, services, selected, onSubmit }: {
  month: string; fee: string; services: Service[]; selected: number[];
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
}) {
  const [chosen, setChosen] = useState<number[]>(selected.filter((id) => services.some((s) => s.id === id)));
  const total = services.length
    ? services.filter((s) => chosen.includes(s.id)).reduce((sum, s) => sum + Number(s.price), 0)
    : Number(fee);

  function toggle(id: number) {
    setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  }

  return (
    <form onSubmit={onSubmit} className="w-full space-y-2">
      <input type="hidden" name="month" value={month} />
      {chosen.map((id) => <input key={id} type="hidden" name="service_id" value={id} />)}
      {services.length > 0 && (
        <div className="space-y-1">
          {services.map((s) => (
            <label key={s.id} className="flex items-center gap-3 font-normal">
              <input type="checkbox" checked={chosen.includes(s.id)} onChange={() => toggle(s.id)} />
              <span className="mr-auto">{s.name}</span>
              <span>Rs {s.price}</span>
            </label>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <strong>Total: Rs {total}</strong>
        <input type="file" name="proof" accept={accept} aria-label="Proof (optional)" />
        <button className="btn" disabled={services.length > 0 && !chosen.length}>Mark paid</button>
      </div>
    </form>
  );
}

export default function PaymentMonths({ memberId, fee, services, selected, months, isAdmin }: {
  memberId: number; fee: string; services: Service[]; selected: number[]; months: Month[]; isAdmin: boolean;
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
                <span className="badge badge-paid">Paid · Rs {m.amount}</span>
                {m.services_text && <span className="text-sm text-[#77798f]">{m.services_text}</span>}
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
                <span className="badge badge-unpaid">Unpaid</span>
                <UnpaidForm month={m.month} fee={fee} services={services} selected={selected} onSubmit={(e) => submit(e, "POST")} />
              </>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}