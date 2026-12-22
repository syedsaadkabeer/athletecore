"use client";
import { useState, type FormEvent } from "react";
import ServicePicker from "@/components/ServicePicker";
import { rs } from "@/lib/format";

export type MemberValues = {
  id: number; member_no: number; full_name: string; phone: string; address: string; nic: string;
  date_of_birth: string; joined_on: string; status: string;
};
export type ServiceOption = { id: number; name: string; price: string };

const fields = [
  ["member_no", "Membership number (blank = next number)", "number"],
  ["full_name", "Full name", "text"],
  ["phone", "Phone number", "tel"],
  ["address", "Address", "text"],
  ["nic", "NIC number", "text"],
  ["date_of_birth", "Date of birth", "date"],
  ["joined_on", "Joining date (blank = today)", "date"],
] as const;

export default function MemberForm({ member, services, selected }: {
  member?: MemberValues; services: ServiceOption[]; selected: number[];
}) {
  const [error, setError] = useState("");
  const [chosen, setChosen] = useState<number[]>(selected);
  const total = services.filter((s) => chosen.includes(s.id)).reduce((sum, s) => sum + Number(s.price), 0);

  function toggle(id: number) {
    setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const data = { ...Object.fromEntries(new FormData(e.currentTarget)), service_ids: chosen };
    const res = await fetch(member ? `/api/members/${member.id}` : "/api/members", {
      method: member ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) return setError(result.error);
    window.location.assign(result.next);
  }

  return (
    <form onSubmit={save} className="grid items-end gap-x-5 gap-y-4 sm:grid-cols-2">
      {fields.map(([name, label, type]) => (
        <label key={name}>
          {label}
          <input className="field" name={name} type={type} defaultValue={member?.[name]}
            min={name === "member_no" ? 1 : undefined} step={name === "member_no" ? "1" : undefined}
            required={["full_name", "phone"].includes(name)} />
        </label>
      ))}
      <label>
        Status
        <select className="field" name="status" defaultValue={member?.status ?? "active"}>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </label>

      {services.length > 0 && (
        <fieldset className="mt-2 sm:col-span-2">
          <legend className="mb-3 text-[.9rem] font-medium">Services</legend>
          <ServicePicker services={services} chosen={chosen} onToggle={toggle} />
          <p className="mt-4 text-lg font-semibold">Monthly total: {rs(total)}</p>
        </fieldset>
      )}

      {error && <p role="alert" className="text-red-700 sm:col-span-2">{error}</p>}
      <button className="btn mt-2 sm:justify-self-start">{member ? "Save changes" : "Add member"}</button>
    </form>
  );
}