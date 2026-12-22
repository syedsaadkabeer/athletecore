"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Dumbbell, Menu, X } from "lucide-react";
import s from "./Landing.module.css";

const NAV = [
  { href: "#features", label: "Features" },
  { href: "#roles", label: "Roles" },
  { href: "#how", label: "How it works" },
  { href: "#pricing", label: "Pricing" },
];

function onScroll(update: () => void) {
  window.addEventListener("scroll", update, { passive: true });
  return () => window.removeEventListener("scroll", update);
}

export default function LandingHeader() {
  const scrolled = useSyncExternalStore(onScroll, () => window.scrollY > 24, () => false);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onDown = (e: PointerEvent) => { if (!menu.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <header className={s.header} data-scrolled={scrolled}>
      <Link href="/" className={s.logo} onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0 }); }}>
        <Image src="/logo-light.png" alt="AthleteCore" width={795} height={160} loading="eager" />
      </Link>
      <nav className={s.nav} aria-label="Main">
        <span className={s.navIcon} aria-hidden="true"><Dumbbell size={22} /></span>
        {NAV.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
      </nav>
      <div className={s.headerActions}>
        <Link href="/login" className={s.signIn}>Sign in</Link>
        <Link href="/signup" className={`${s.pill} ${s.headerCta}`}>Register your gym</Link>
        <div ref={menu} className={s.menu} data-open={open}>
          <button type="button" aria-label="Menu" aria-expanded={open} aria-controls="landing-menu" onClick={() => setOpen(!open)}>
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
          <nav id="landing-menu" aria-label="Mobile" onClick={() => setOpen(false)}>
            {NAV.map((n) => <a key={n.href} href={n.href}>{n.label}</a>)}
            <Link href="/login">Sign in</Link>
            <Link href="/signup">Register your gym</Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
