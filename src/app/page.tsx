import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Landing from "@/components/Landing";
import { getGym } from "@/lib/auth";

export const metadata: Metadata = {
  title: "AthleteCore | Gym management software",
  description:
    "AthleteCore keeps gym members, monthly fees, attendance and staff in one place. Admin and manager logins, payment proof and analytics included.",
};

export default async function Home() {
  // Signed-in gyms go straight to the app, visitors see the landing page.
  if (await getGym()) redirect("/dashboard");
  return <Landing />;
}
