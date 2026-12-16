"use client";
import { useState, type FormEvent } from "react";

export type MemberValues = {
  id: number; member_no: number; full_name: string; phone: string; address: string; nic: string;
  date_of_birth: string; joined_on: string; monthly_fee: string; status: string;
};

const fields = [
  ["member_no", "Membership number (blank = next number)", "number"],
  ["full_name", "Full name", "text"],
  ["phone", "Phone number", "tel"],
  ["address", "Address", "text"],
  ["nic", "NIC number", "text"],
  ["date_of_birth", "Date of birth", "date"],
  ["joined_on", "Joining date (blank = today)", "date"],
  ["monthly_fee", "Monthly fee", "number"],
] as const;

export default function MemberForm({ member }: { member?: MemberValues }) {
  const [error, setError] = useState("");

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const res = await fetch(member ? `/api/members/${member.id}` : "/api/members", {
      method: member ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
    });
    const result = await res.json();
    if (!res.ok) return setError(result.error);
    window.location.assign(result.next);
  }

  return (
    <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
      {fields.map(([name, label, type]) => (
        <label key={name}>
          {label}
          <input className="field" name={name} type={type} defaultValue={member?.[name]}
            min={name === "member_no" ? 1 : type === "number" ? 0 : undefined}
            step={name === "monthly_fee" ? "0.01" : name === "member_no" ? "1" : undefined}
            required={["full_name", "phone", "monthly_fee"].includes(name)} />
        </label>
      ))}
      <label>
        Status
        <select className="field" name="status" defaultValue={member?.status ?? "active"}>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </label>
      {error && <p className="text-red-700 sm:col-span-2">{error}</p>}
      <button className="btn sm:col-span-2">{member ? "Save changes" : "Add member"}</button>
    </form>
  );
}