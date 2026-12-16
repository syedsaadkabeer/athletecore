import type { LucideIcon } from "lucide-react";

const tones = {
  purple: { box: "bg-[#f0ebff]", icon: "text-[#7654e8]", bar: "#7654e8" },
  green: { box: "bg-[#e3f6ee]", icon: "text-[#16a36a]", bar: "#16a36a" },
  amber: { box: "bg-[#fef3dc]", icon: "text-[#f59e0b]", bar: "#f59e0b" },
};
export type Tone = keyof typeof tones;

export function StatCard({ label, value, hint, tone, Icon }: {
  label: string; value: string | number; hint?: string; tone: Tone; Icon: LucideIcon;
}) {
  return (
    <div className={`rounded-2xl p-5 ${tones[tone].box}`}>
      <Icon size={22} className={tones[tone].icon} />
      <p className="mt-3 text-3xl font-extrabold">{value}</p>
      <p className="text-sm text-[#77798f]">{label}</p>
      {hint && <p className={`text-sm font-semibold ${tones[tone].icon}`}>{hint}</p>}
    </div>
  );
}

export function Bar({ label, value, percent, tone }: {
  label: string; value: string; percent: number; tone: Tone;
}) {
  return (
    <div className="mb-4">
      <div className="mb-1 flex justify-between text-sm">
        <span className="text-[#77798f]">{label}</span>
        <strong>{value}</strong>
      </div>
      <div className="h-2.5 rounded-full bg-[#e9eaf2]">
        <div className="h-2.5 rounded-full" style={{ width: `${Math.min(100, Math.max(0, percent))}%`, background: tones[tone].bar }} />
      </div>
    </div>
  );
}