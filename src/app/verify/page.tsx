import VerifyButton from "@/components/VerifyButton";

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <main className="mx-auto max-w-sm px-4">
      <h1 className="mb-3 text-2xl">Confirm your email</h1>
      {token ? <VerifyButton token={token} /> : <p>This link is incomplete. Open the link from your email again.</p>}
    </main>
  );
}