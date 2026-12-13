import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

export type Session = {
  gymId: number;
  role: "admin" | "manager";
  name: string;
  managerId: number | null;
};

const secret = new TextEncoder().encode(process.env.JWT_SECRET);

async function setCookie(name: "gym" | "session", data: object, hours: number) {
  const token = await new SignJWT({ ...data })
    .setProtectedHeader({ alg: "HS256" })
    .setAudience(name)
    .setExpirationTime(`${hours}h`)
    .sign(secret);

  (await cookies()).set(name, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: hours * 3600,
  });
}

async function readCookie<T>(name: "gym" | "session"): Promise<T | null> {
  const token = (await cookies()).get(name)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret, { audience: name });
    return payload as T;
  } catch {
    return null;
  }
}

export const startGym = (gymId: number) => setCookie("gym", { gymId }, 24 * 30);
export const startSession = (session: Session) => setCookie("session", session, 8);
export const getGym = () => readCookie<{ gymId: number }>("gym");

export async function getSession(): Promise<Session | null> {
  const gym = await getGym();
  const session = await readCookie<Session>("session");
  if (!gym || !session || gym.gymId !== session.gymId) return null;

  if (session.role === "manager") {
    const { rowCount } = await db.query(
      "SELECT 1 FROM managers WHERE id=$1 AND gym_id=$2 AND deleted_at IS NULL",
      [session.managerId, session.gymId]
    );
    if (!rowCount) return null;
  }
  return session;
}

export async function requireSession() {
  const session = await getSession();
  if (!session) redirect((await getGym()) ? "/role" : "/login");
  return session;
}