"use client";
import { useEffect, useRef, useState } from "react";

const FEATURES = [
  { title: "Separate data for every gym", text: "Each gym sees only its own members, payments and staff. Nothing is shared between businesses." },
  { title: "Admin and manager roles", text: "Admins can do everything. Managers can add and view members and record fees, but can’t edit or delete." },
  { title: "Staff accounts and activity log", text: "Create manager logins in seconds, and see who added, edited or deleted what, and when." },
  { title: "Complete member profiles", text: "Phone, address, date of birth, membership number and NIC in one place. NIC numbers are stored encrypted." },
  { title: "Instant search", text: "Find anyone by name, phone number or membership number as you type." },
  { title: "Monthly fee tracking", text: "Every month since joining shows Paid or Unpaid, so overdue fees are easy to spot." },
  { title: "Payment proof", text: "Attach a JPG, PNG or PDF to any payment as proof, and open it again whenever you need it." },
  { title: "Your own services and prices", text: "Add the services your gym offers. A member’s monthly total follows the services they choose." },
  { title: "Simple attendance check-in", text: "Members type their membership number to check in. Every day shows a green P or a red A on their calendar." },
  { title: "Analytics for owners", text: "Monthly revenue, new members and active members (21+ days) with progress bars you can read at a glance." },
];

const COLS = 64;
const ROWS = 14;
const HIT = 24;

export default function FlowCanvas() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const wrap = box.current;
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!wrap || !el || !ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const font = getComputedStyle(wrap).fontFamily;
    const mouse = { x: -999, y: -999 };
    const drift = Array.from({ length: 34 }, () => ({
      x: Math.random(), y: Math.random(),
      vx: (Math.random() - 0.5) * 0.015, vy: (Math.random() - 0.5) * 0.015,
    }));
    let w = 0, h = 0, t = 0, raf = 0, hovered = -1;
    let speed = reduce ? 0 : 1;
    let last = performance.now();

    const resize = () => {
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      el.width = w * dpr;
      el.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const ribbonY = (x: number, row: number) => {
      const mid = (ROWS - 1) / 2;
      const cy = h * (h < 520 ? 0.36 : 0.5);
      const spread = 5 + 9 * (0.5 + 0.5 * Math.sin(x * 0.0045 + t * 0.35));
      return cy + Math.sin(x * 0.0065 + t * 0.5) * h * 0.12 + (row - mid) * spread + Math.sin(x * 0.014 - t * 0.7 + row * 0.2) * 6;
    };

    const nodePos = (i: number) => {
      const x = w * (0.08 + i * 0.093);
      return { x, y: ribbonY(x, (ROWS - 1) / 2 + ((i % 3) - 1) * 3) };
    };

    const circle = (x: number, y: number, r: number) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const target = reduce ? 0 : hovered >= 0 ? 0.06 : 1;
      speed += (target - speed) * 0.08;
      t += dt * speed;

      ctx.clearRect(0, 0, w, h);

      // Drifting network of nodes
      for (const d of drift) {
        d.x = (d.x + d.vx * dt * speed + 1) % 1;
        d.y = (d.y + d.vy * dt * speed + 1) % 1;
      }
      ctx.lineWidth = 1;
      for (let a = 0; a < drift.length; a++) {
        const A = drift[a];
        for (let b = a + 1; b < drift.length; b++) {
          const B = drift[b];
          const dist = Math.hypot((A.x - B.x) * w, (A.y - B.y) * h);
          if (dist < 140) {
            ctx.strokeStyle = `rgba(255,255,255,${0.2 * (1 - dist / 140)})`;
            ctx.beginPath();
            ctx.moveTo(A.x * w, A.y * h);
            ctx.lineTo(B.x * w, B.y * h);
            ctx.stroke();
          }
        }
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        circle(A.x * w, A.y * h, 1.8);
        ctx.fill();
      }

      // Flowing ribbon of dotted lines
      for (let r = 0; r < ROWS; r++) {
        const edge = Math.abs(r - (ROWS - 1) / 2) / ((ROWS - 1) / 2);
        ctx.strokeStyle = `rgba(216,237,251,${0.38 - edge * 0.24})`;
        ctx.beginPath();
        for (let c = 0; c < COLS; c++) {
          const x = (c / (COLS - 1)) * w;
          const y = ribbonY(x, r);
          if (c) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.stroke();
        ctx.fillStyle = `rgba(255,255,255,${0.85 - edge * 0.5})`;
        for (let c = 0; c < COLS; c += 2) {
          const x = (c / (COLS - 1)) * w;
          circle(x, ribbonY(x, r), 1.3);
          ctx.fill();
        }
      }

      // Which feature dot is under the pointer
      let next = -1;
      let best = HIT;
      for (let i = 0; i < FEATURES.length; i++) {
        const p = nodePos(i);
        const d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (d < best) { best = d; next = i; }
      }
      if (next !== hovered) {
        hovered = next;
        setActive(next);
        el.style.cursor = next >= 0 ? "pointer" : "default";
      }

      // Feature dots
      ctx.font = `600 11px ${font}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < FEATURES.length; i++) {
        const { x, y } = nodePos(i);
        const on = i === hovered;
        const pulse = 0.5 + 0.5 * Math.sin(now / 600 + i);
        const reach = on ? 34 : 24;
        const glow = ctx.createRadialGradient(x, y, 0, x, y, reach);
        glow.addColorStop(0, `rgba(215,240,74,${on ? 0.7 : 0.4})`);
        glow.addColorStop(1, "rgba(215,240,74,0)");
        ctx.fillStyle = glow;
        circle(x, y, reach);
        ctx.fill();
        ctx.strokeStyle = `rgba(215,240,74,${0.35 + pulse * 0.3})`;
        circle(x, y, 12 + pulse * 5);
        ctx.stroke();
        ctx.fillStyle = on ? "#ffffff" : "#d7f04a";
        circle(x, y, on ? 11 : 9);
        ctx.fill();
        ctx.fillStyle = "#0e1424";
        ctx.fillText(String(i + 1), x, y + 0.5);
      }

      raf = requestAnimationFrame(frame);
    };

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") { mouse.x = -999; mouse.y = -999; }
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(wrap);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", move);
    el.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  const feature = active >= 0 ? FEATURES[active] : null;

  return (
    <div ref={box} className="flow">
      <canvas ref={canvas} aria-hidden="true" />
      <div className="flow-card" aria-hidden="true">
        {feature ? (
          <>
            <p className="flow-count">Feature {active + 1} of {FEATURES.length}</p>
            <h3>{feature.title}</h3>
            <p>{feature.text}</p>
          </>
        ) : (
          <>
            <h3>See what AthleteCore does</h3>
            <p>Hover over a glowing dot, or tap one on a phone, to explore {FEATURES.length} ways it runs your gym.</p>
          </>
        )}
      </div>
      <ul className="sr-only">
        {FEATURES.map((f) => <li key={f.title}>{f.title}: {f.text}</li>)}
      </ul>
    </div>
  );
}