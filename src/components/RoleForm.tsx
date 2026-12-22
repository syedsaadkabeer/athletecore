"use client";
import { useState } from "react";
import AuthForm from "@/components/AuthForm";

export default function RoleForm() {
  const [role, setRole] = useState<"admin" | "manager">("manager");

  return (
    <>
      <div className="role-tabs">
        {(["admin", "manager"] as const).map((r) => (
          <button key={r} type="button" onClick={() => setRole(r)} aria-pressed={role === r}>
            {r === "admin" ? "Admin" : "Manager"}
          </button>
        ))}
      </div>
      <AuthForm key={role} url="/api/auth/role" button="Continue" extra={{ role }} fields={[
        { name: "login", label: role === "admin" ? "Gym email" : "Manager username", type: "text" },
        { name: "password", label: "Password", type: "password" },
      ]} />
    </>
  );
}