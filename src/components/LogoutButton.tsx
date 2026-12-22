"use client";

export default function LogoutButton() {
  async function logout(all: boolean) {
    await fetch(`/api/auth/logout${all ? "?all" : ""}`, { method: "POST" });
    window.location.assign(all ? "/login" : "/role");
  }
  return (
    <div className="grid gap-2">
      <button onClick={() => logout(false)}>Switch user</button>
      <button onClick={() => logout(true)}>Sign out of gym</button>
    </div>
  );
}