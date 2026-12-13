"use client";

export default function LogoutButton() {
  async function logout(all: boolean) {
    await fetch(`/api/auth/logout${all ? "?all" : ""}`, { method: "POST" });
    window.location.assign(all ? "/login" : "/role");
  }
  return (
    <span className="space-x-4">
      <button onClick={() => logout(false)} className="underline">Switch user</button>
      <button onClick={() => logout(true)} className="underline">Sign out of gym</button>
    </span>
  );
}