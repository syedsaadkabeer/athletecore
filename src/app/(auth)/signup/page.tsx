import Link from "next/link";
import AuthForm from "@/components/AuthForm";

export default function SignupPage() {
  return (
    <main>
      <p className="auth-eyebrow">Get started</p>
      <h1>Register your gym</h1>
      <p className="auth-note mb-8">We’ll email you a link to confirm your address.</p>
      <AuthForm url="/api/auth/signup" button="Create account" fields={[
        { name: "gym_name", label: "Gym name", type: "text" },
        { name: "email", label: "Email", type: "email" },
        { name: "password", label: "Password (8+ characters)", type: "password" },
      ]} />
      <p className="auth-alt">Already have an account? <Link href="/login" className="auth-pill">Sign in</Link></p>
    </main>
  );
}
