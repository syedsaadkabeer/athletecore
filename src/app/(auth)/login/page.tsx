import Link from "next/link";
import AuthForm from "@/components/AuthForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  const { reset } = await searchParams;
  return (
    <main className="mx-auto max-w-sm px-4">
      <h1 className="mb-1 text-3xl font-black">Sign in</h1>
      <p className="mb-6 text-[#77798f]">Use the email you registered your gym with.</p>
      {reset && <p className="mb-4 text-green-700">Password updated. Sign in with your new password.</p>}
      <AuthForm url="/api/auth/login" button="Sign in" fields={[
        { name: "email", label: "Gym email", type: "email" },
        { name: "password", label: "Password", type: "password" },
      ]} />
      <div className="mt-4 space-y-1">
        <Link href="/forgot" className="block underline">Forgot password?</Link>
        <Link href="/check-email" className="block underline">Resend verification email</Link>
        <Link href="/signup" className="block underline">Register your gym</Link>
      </div>
    </main>
  );
}