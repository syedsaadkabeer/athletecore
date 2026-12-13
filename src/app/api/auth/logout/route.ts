import { cookies } from "next/headers";

export async function POST(request: Request) {
  const store = await cookies();
  store.delete("session");
  if (new URL(request.url).searchParams.has("all")) store.delete("gym");
  return Response.json({ ok: true });
}