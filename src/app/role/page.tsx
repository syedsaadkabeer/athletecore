import { redirect } from "next/navigation";
import RoleForm from "@/components/RoleForm";
import { getGym } from "@/lib/auth";

export default async function RolePage() {
  if (!(await getGym())) redirect("/login");
  return (
    <main className="mx-auto mt-20 max-w-sm px-4">
      <h1 className="mb-6 text-3xl font-black">Who’s signing in?</h1>
      <RoleForm />
    </main>
  );
}