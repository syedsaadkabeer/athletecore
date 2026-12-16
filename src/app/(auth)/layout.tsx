import Image from "next/image";
import FlowCanvas from "@/components/FlowCanvas";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth">
      <section className="auth-art">
        <FlowCanvas />
        <div className="auth-hero">
          <Image src="/logo.png" alt="AthleteCore" width={795} height={160} priority />
          
        </div>
      </section>
      <div className="auth-form">
        <div className="auth-card">{children}</div>
      </div>
    </div>
  );
}