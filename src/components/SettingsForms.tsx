"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

function useSave(url: string) {
  const router = useRouter();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function save(e: FormEvent<HTMLFormElement>, done: string) {
    e.preventDefault();
    const form = e.currentTarget;
    const res = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    if (!res.ok) return setMsg({ ok: false, text: (await res.json()).error });
    setMsg({ ok: true, text: done });
    if (url.endsWith("password")) form.reset();
    router.refresh();
  }
  return { msg, save };
}

const Note = ({ msg }: { msg: { ok: boolean; text: string } | null }) =>
  msg && <p className={msg.ok ? "text-green-700" : "text-red-700"}>{msg.text}</p>;

export default function SettingsForms({ name, email, fee }: { name: string; email: string; fee: string }) {
  const rename = useSave("/api/settings/name");
  const feeForm = useSave("/api/settings/fee");
  const password = useSave("/api/settings/password");

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={(e) => rename.save(e, "Business name updated")} className="bg-white space-y-3 p-6">
        <h2 className="font-bold">Business</h2>
        <label className="block">Business name
          <input className="field" name="name" defaultValue={name} required />
        </label>
        <p className="text-sm text-[#77798f]">Account email: {email}</p>
        <Note msg={rename.msg} />
        <button className="btn">Save name</button>
      </form>

      <form onSubmit={(e) => feeForm.save(e, "Monthly fee updated")} className="bg-white space-y-3 p-6">
        <h2 className="font-bold">Monthly fee</h2>
        <label className="block">Fee for every member (Rs)
          <input className="field" name="fee" type="number" min="1" step="0.01" defaultValue={Number(fee) || ""} required />
        </label>
        <p className="text-sm text-[#77798f]">Applies to all members. Payments already recorded keep their amount.</p>
        <Note msg={feeForm.msg} />
        <button className="btn">Save fee</button>
      </form>

      <form onSubmit={(e) => password.save(e, "Password changed")} className="bg-white space-y-3 p-6">
        <h2 className="font-bold">Change password</h2>
        <label className="block">Current password
          <input className="field" name="current" type="password" autoComplete="current-password" required />
        </label>
        <label className="block">New password (8+ characters)
          <input className="field" name="next" type="password" autoComplete="new-password" required />
        </label>
        <Note msg={password.msg} />
        <button className="btn">Change password</button>
      </form>
    </div>
  );
}