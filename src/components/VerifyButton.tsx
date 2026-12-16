"use client";
import { useState } from "react";

export default function VerifyButton({ token }: { token: string }) {
  const [error, setError] = useState("");

  async function verify() {
    setError("");
    const res = await fetch("/api/auth/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const result = await res.json();
    if (!res.ok) return setError(result.error);
    window.location.assign(result.next);
  }

  return (
    <>
      {error && <p className="mb-3 text-red-700">{error}</p>}
      <button className="btn w-full" onClick={verify}>Confirm my email</button>
    </>
  );
}