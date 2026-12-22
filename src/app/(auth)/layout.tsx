import Image from "next/image";
import Link from "next/link";
import { poppins } from "@/app/fonts";
import FlowCanvas from "@/components/FlowCanvas";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`auth ${poppins.className}`}>
      <section className="auth-art">
        <Image src="/landing/gym.jpg" alt="" fill preload sizes="(max-width: 900px) 100vw, 54vw" className="auth-photo" />
        <FlowCanvas />
        <div className="auth-hero">
          <Link href="/" className="auth-logo">
            <Image src="/logo-light.png" alt="AthleteCore" width={795} height={160} loading="eager" />
          </Link>
          <h2>Train members, not spreadsheets.</h2>
        </div>
      </section>
      <div className="auth-form">
        <div className="auth-card">{children}</div>
      </div>
    </div>
  );
}
