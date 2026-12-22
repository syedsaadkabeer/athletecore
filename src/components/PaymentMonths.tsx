"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import ServicePicker from "@/components/ServicePicker";
import { rs } from "@/lib/format";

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
    <form onSubmit={onSubmit} className="space-y-4">
      <input type="hidden" name="month" value={month} />
      {chosen.map((id) => <input key={id} type="hidden" name="service_id" value={id} />)}
      {services.length > 0 && <ServicePicker services={services} chosen={chosen} onToggle={toggle} />}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <strong className="mr-auto text-lg font-semibold">Total: {rs(total)}</strong>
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
    <section className="card">
      {error && <p role="alert" className="mb-4 text-red-700">{error}</p>}
      <ul className="rows">
        {months.map((m) => (
          <li key={m.month} className="grid gap-x-8 gap-y-4 lg:grid-cols-[11rem_minmax(0,1fr)]">
            <div className="flex items-center justify-between gap-3 self-start lg:block">
              <strong className="block font-semibold lg:mb-2">{m.label}</strong>
              <span className={`badge badge-${m.id ? "paid" : "unpaid"}`}>{m.id ? "Paid" : "Unpaid"}</span>
            </div>
            {m.id ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <p className="mr-auto">
                    <strong className="text-lg font-semibold">{rs(m.amount ?? 0)}</strong>
                    {m.services_text && <span className="block text-sm text-muted">{m.services_text}</span>}
                  </p>
                  {m.has_proof && <a className="btn btn-line btn-sm" href={`/api/payments/${m.id}/proof`} target="_blank">View proof</a>}
                  {isAdmin && m.has_proof && (
                    <button className="btn btn-line btn-sm" onClick={() => confirm("Delete this proof?") && send(`${url}?month=${m.month}&proofOnly`, "DELETE")}>Delete proof</button>
                  )}
                  {isAdmin && (
                    <button className="btn btn-danger btn-sm" onClick={() => confirm(`Mark ${m.label} unpaid? Its proof will be deleted.`) && send(`${url}?month=${m.month}`, "DELETE")}>Mark unpaid</button>
                  )}
                </div>
                {isAdmin && (
                  <form onSubmit={(e) => submit(e, "PUT")} className="flex flex-wrap items-center gap-3">
                    <input type="hidden" name="month" value={m.month} />
                    <input type="file" name="proof" accept={accept} required aria-label="Proof file" className="min-w-0" />
                    <button className="btn btn-line btn-sm">{m.has_proof ? "Replace proof" : "Upload proof"}</button>
                  </form>
                )}
              </div>
            ) : (
              <UnpaidForm month={m.month} fee={fee} services={services} selected={selected} onSubmit={(e) => submit(e, "POST")} />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
