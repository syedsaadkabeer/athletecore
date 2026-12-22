import Link from "next/link";
import AuthForm from "@/components/AuthForm";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ reset?: string }> }) {
  const { reset } = await searchParams;
  return (
    <main>
      <p className="auth-eyebrow">Welcome back</p>
      <h1>Sign in</h1>
      <p className="auth-note mb-8">Use the email you registered your gym with.</p>
      {reset && <p className="mb-4 text-green-700">Password updated. Sign in with your new password.</p>}
      <AuthForm url="/api/auth/login" button="Sign in" fields={[
        { name: "email", label: "Gym email", type: "email" },
        { name: "password", label: "Password", type: "password" },
      ]} />
      <div className="mt-5 flex flex-wrap justify-between gap-x-6 gap-y-2">
        <Link href="/forgot" className="underline">Forgot password?</Link>
        <Link href="/check-email" className="underline">Resend verification email</Link>
      </div>
      <p className="auth-alt">New to AthleteCore? <Link href="/signup" className="auth-pill">Register your gym</Link></p>
    </main>
  );
}
