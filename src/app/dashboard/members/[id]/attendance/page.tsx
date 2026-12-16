import Link from "next/link";
import { notFound } from "next/navigation";
import AttendanceActions from "@/components/AttendanceActions";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";

type Day = { label: string; day: string; mark: "P" | "A" | "C" | "" };

const colours = { P: "bg-green-600 text-white", A: "bg-red-600 text-white", C: "bg-gray-300", "": "bg-white" };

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
      <Link href={`/dashboard/members/${id}`} className="underline">Back to member</Link>
      <h1 className="my-4 text-2xl font-bold">Attendance: {member.rows[0].full_name}</h1>
      <AttendanceActions memberId={id} isAdmin={role === "admin"} />

      {[...months].map(([label, days]) => (
        <section key={label} className="mb-6">
          <h2 className="mb-2 font-bold">
            {label}: {days.filter((d) => d.mark === "P").length} days present
          </h2>
          <div className="grid grid-cols-7 gap-1 text-center">
            {days.map((d) => (
              <div key={d.day} className={`rounded-lg border border-[#e9eaf2] p-2 ${colours[d.mark]}`}>
                <div className="text-xs">{d.day}</div>
                <strong>{d.mark || "–"}</strong>
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}