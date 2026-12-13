import Link from "next/link";
import AuthForm from "@/components/AuthForm";

export default function SignupPage() {
  return (
    <main className="mx-auto mt-20 max-w-sm px-4">
      <h1 className="mb-6 text-3xl font-black">Register your gym</h1>
      <AuthForm url="/api/auth/signup" button="Create account" fields={[
        { name: "gym_name", label: "Gym name", type: "text" },
        { name: "email", label: "Email", type: "email" },
        { name: "password", label: "Password (8+ characters)", type: "password" },
      ]} />
      <Link href="/login" className="mt-4 block underline">I already have an account</Link>
    </main>
  );
}