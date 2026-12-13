import Link from "next/link";
import AuthForm from "@/components/AuthForm";

export default function LoginPage() {
  return (
    <main className="mx-auto mt-20 max-w-sm px-4">
      <h1 className="mb-6 text-3xl font-black">AthleteCore</h1>
      <AuthForm url="/api/auth/login" button="Sign in" fields={[
        { name: "email", label: "Gym email", type: "email" },
        { name: "password", label: "Password", type: "password" },
      ]} />
      <Link href="/signup" className="mt-4 block underline">Register your gym</Link>
    </main>
  );
}