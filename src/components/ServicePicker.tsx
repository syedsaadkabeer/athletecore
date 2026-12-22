import { rs } from "@/lib/format";

export default function ServicePicker({ services, chosen, onToggle }: {
  services: { id: number; name: string; price: string }[]; chosen: number[]; onToggle: (id: number) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {services.map((s) => (
        <label key={s.id} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border border-line px-4 py-2 transition-colors hover:border-ink has-checked:border-transparent has-checked:bg-mist">
          <input type="checkbox" checked={chosen.includes(s.id)} onChange={() => onToggle(s.id)} />
          <span className="mr-auto wrap-anywhere">{s.name}</span>
          <span className="font-semibold whitespace-nowrap">{rs(s.price)}</span>
        </label>
      ))}
    </div>
  );
}
