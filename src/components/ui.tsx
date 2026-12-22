import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, type LucideIcon } from "lucide-react";

export function PageHeader({ title, note, back, children }: {
  title: string; note?: string; back?: { href: string; label: string }; children?: ReactNode;
}) {
  return (
    <header className="mb-6">
      {back && <Link href={back.href} className="btn btn-line btn-sm mb-5"><ArrowLeft size={16} aria-hidden="true" /> {back.label}</Link>}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[clamp(2rem,4vw,2.75rem)] tracking-[-.045em] wrap-anywhere">{title}</h1>
          {note && <p className="mt-2 text-muted">{note}</p>}
        </div>
        {children}
      </div>
    </header>
  );
}

const tones = {
  white: { box: "bg-white", icon: "bg-mist", label: "text-muted" },
  lime: { box: "bg-lime", icon: "bg-white", label: "text-ink" },
  ink: { box: "bg-ink text-white", icon: "bg-lime text-ink", label: "text-[#c3cad6]" },
};

export function StatCard({ label, value, tone = "white", Icon }: {
  label: string; value: string | number; tone?: keyof typeof tones; Icon: LucideIcon;
}) {
  return (
    <div className={`@container rounded-[28px] p-5 sm:p-6 ${tones[tone].box}`}>
      <div className="flex items-center gap-4 sm:block">
        <span className={`grid size-11 flex-none place-items-center rounded-full ${tones[tone].icon}`}><Icon size={20} aria-hidden="true" /></span>
        <div className="sm:mt-6">
          <p className="text-[clamp(1.25rem,14cqw,2rem)] leading-tight font-semibold tracking-[-.04em]">{value}</p>
          <p className={`mt-1 text-sm ${tones[tone].label}`}>{label}</p>
        </div>
      </div>
    </div>
  );
}

export function Meter({ percent }: { percent: number }) {
  return (
    <div className="h-3 overflow-hidden rounded-full bg-mist">
      <div className="h-full rounded-full bg-sky" style={{ width: `${Math.min(100, Math.max(0, percent))}%` }} />
    </div>
  );
}

export function Bar({ label, value, percent }: { label: string; value: string; percent: number }) {
  return (
    <div>
      <div className="mb-2 flex justify-between gap-4">
        <span className="text-muted">{label}</span>
        <strong className="font-semibold">{value}</strong>
      </div>
      <Meter percent={percent} />
    </div>
  );
}

export function Avatar({ name, id }: { name: string; id: number }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((word) => [...word][0]).join("").toUpperCase();
  return <span className={`avatar avatar-${id % 3}`} aria-hidden="true">{initials}</span>;
}
