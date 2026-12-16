"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type Msg = { ok: boolean; text: string } | null;

function useSave(url: string) {
  const router = useRouter();
  const [msg, setMsg] = useState<Msg>(null);

  async function save(e: FormEvent<HTMLFormElement>, done: string) {
    e.preventDefault();
    const res = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
    });
    if (!res.ok) return setMsg({ ok: false, text: (await res.json()).error });
    setMsg({ ok: true, text: done });
    router.refresh();
  }
  return { msg, save };
}

const Note = ({ msg }: { msg: Msg }) =>
  msg && <p className={msg.ok ? "text-green-700" : "text-red-700"}>{msg.text}</p>;

function PasswordLink() {
  const [msg, setMsg] = useState<Msg>(null);
  const [busy, setBusy] = useState(false);

  async function send() {
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/settings/password", { method: "POST" });
    const data = await res.json();
    setMsg(res.ok
      ? { ok: true, text: `Link sent to ${data.email}. It works for 1 hour.` }
      : { ok: false, text: data.error });
    setBusy(false);
  }

  return (
    <div className="bg-white space-y-3 p-6">
      <h2 className="font-bold">Change password</h2>
      <p className="text-sm text-[#77798f]">
        For your security, passwords are changed through a link we email to your account address.
      </p>
      <Note msg={msg} />
      <button className="btn" onClick={send} disabled={busy}>
        {busy ? "Sending…" : "Email me a reset link"}
      </button>
    </div>
  );
}

export default function SettingsForms({ name, email, fee }: { name: string; email: string; fee: string }) {
  const rename = useSave("/api/settings/name");
  const feeForm = useSave("/api/settings/fee");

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
        <p className="text-sm text-[#77798f]">Used when no services are added. Payments already recorded keep their amount.</p>
        <Note msg={feeForm.msg} />
        <button className="btn">Save fee</button>
      </form>

      <PasswordLink />
    </div>
  );
}