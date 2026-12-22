import { notFound } from "next/navigation";
import AttendanceActions from "@/components/AttendanceActions";
import { PageHeader } from "@/components/ui";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";

type Day = { label: string; day: string; mark: "P" | "A" | "C" | "" };

const colours = { P: "bg-lime", A: "bg-coral", C: "bg-[#e1e7ea]", "": "border border-line" };
const key = [["P", "Present"], ["A", "Absent"], ["C", "Gym closed"]] as const;

export default async function AttendancePage({ params }: { params: Promise<{ id: string }> }) {
  const { gymId, role } = await requireSession();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const member = await db.query("SELECT full_name FROM members WHERE id=$1 AND gym_id=$2", [id, gymId]);
  if (!member.rows[0]) notFound();

  const { rows } = await db.query<Day>(
    `SELECT to_char(d,'FMMonth YYYY') AS label, to_char(d,'FMDD') AS day,
       CASE WHEN a.day IS NOT NULL THEN 'P'
            WHEN c.day IS NOT NULL THEN 'C'
            WHEN d::date < CURRENT_DATE THEN 'A'
            ELSE '' END AS mark
     FROM members m
     CROSS JOIN LATERAL generate_series(m.joined_on::timestamp, CURRENT_DATE::timestamp, interval '1 day') AS d
     LEFT JOIN attendance a ON a.member_id=m.id AND a.day=d::date
     LEFT JOIN closed_days c ON c.gym_id=m.gym_id AND c.day=d::date
     WHERE m.id=$1 AND m.gym_id=$2
     ORDER BY date_trunc('month', d) DESC, d`,
    [id, gymId]
  );

  const months = new Map<string, Day[]>();
  for (const row of rows) months.set(row.label, [...(months.get(row.label) ?? []), row]);

  return (
    <>
      <PageHeader title="Attendance" note={member.rows[0].full_name} back={{ href: `/dashboard/members/${id}`, label: "Back to member" }} />
      <AttendanceActions memberId={id} isAdmin={role === "admin"} />

      <ul className="my-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
        {key.map(([mark, meaning]) => (
          <li key={mark} className="flex items-center gap-2">
            <span className={`grid size-7 place-items-center rounded-lg text-xs font-semibold text-ink ${colours[mark]}`}>{mark}</span> {meaning}
          </li>
        ))}
      </ul>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        {[...months].map(([label, days]) => (
          <section key={label} className="card">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4">
              <h2>{label}</h2>
              <p className="text-sm text-muted">{days.filter((d) => d.mark === "P").length} days present</p>
            </div>
            <div className="grid grid-cols-7 gap-1.5 text-center">
              {days.map((d) => (
                <div key={d.day} className={`rounded-xl py-1.5 ${colours[d.mark]}`}>
                  <div className="text-xs">{d.day}</div>
                  <strong className="text-sm font-semibold">{d.mark || "–"}</strong>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
