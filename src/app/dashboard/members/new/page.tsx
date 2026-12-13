import MemberForm from "@/components/MemberForm";
import { requireSession } from "@/lib/auth";

export default async function NewMemberPage() {
  await requireSession();
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Add member</h1>
      <MemberForm />
    </>
  );
}