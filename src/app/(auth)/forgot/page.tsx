import Link from "next/link";
import AuthForm from "@/components/AuthForm";

export default async function ForgotPage({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const { sent } = await searchParams;
  return (
    <main className="mx-auto max-w-sm px-4">
      <h1 className="mb-3 text-2xl">Forgot your password?</h1>
      {sent && <p className="mb-4 text-green-700">If that email has an account, a reset link is on its way. It works for 1 hour.</p>}
      <AuthForm url="/api/auth/forgot" button="Send reset link" fields={[{ name: "email", label: "Gym email", type: "email" }]} />
      <Link href="/login" className="mt-4 block underline">Back to sign in</Link>
    </main>
  );
}