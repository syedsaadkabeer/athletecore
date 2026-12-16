import Link from "next/link";
import AuthForm from "@/components/AuthForm";

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <main className="mx-auto max-w-sm px-4">
      <h1 className="mb-3 text-2xl">Choose a new password</h1>
      {token ? (
        <AuthForm url="/api/auth/reset" button="Save password" extra={{ token }}
          fields={[{ name: "password", label: "New password (8+ characters)", type: "password" }]} />
      ) : (
        <p>This link is incomplete. <Link href="/forgot" className="underline">Request a new one</Link>.</p>
      )}
    </main>
  );
}