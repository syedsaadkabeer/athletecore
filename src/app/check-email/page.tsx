import Link from "next/link";
import AuthForm from "@/components/AuthForm";

export default async function CheckEmailPage({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const { sent } = await searchParams;
  return (
    <main className="mx-auto max-w-sm px-4">
      <h1 className="mb-3 text-2xl">Check your email</h1>
      <p className="mb-4">We sent you a link to confirm your address. It works for 24 hours.</p>
      {sent && <p className="mb-4 text-green-700">If that account needs verifying, a new link is on its way.</p>}
      <h2 className="mb-2 font-bold">Didn’t get it?</h2>
      <AuthForm url="/api/auth/resend" button="Send a new link" fields={[{ name: "email", label: "Your email", type: "email" }]} />
      <Link href="/login" className="mt-4 block underline">Back to sign in</Link>
    </main>
  );
}