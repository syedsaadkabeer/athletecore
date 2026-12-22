import CheckInForm from "@/components/CheckInForm";
import { Avatar, PageHeader } from "@/components/ui";
import { requireSession } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function MarkAttendancePage() {
  const { gymId } = await requireSession();
  const { rows } = await db.query(
    `SELECT m.id, m.member_no, m.full_name, to_char(a.scanned_at, 'HH12:MI AM') AS time
     FROM attendance a JOIN members m ON m.id = a.member_id
     WHERE a.gym_id=$1 AND a.day = CURRENT_DATE
     ORDER BY a.scanned_at DESC`,
    [gymId]
  );

  return (
    <>
      <PageHeader title="Mark attendance" />
      <CheckInForm />
      <section className="card mt-4">
        <h2 className="mb-5">Present today ({rows.length})</h2>
        <ul className="rows">
          {rows.map((r) => (
            <li key={r.id} className="flex items-center gap-4">
              <Avatar name={r.full_name} id={r.id} />
              <p className="mr-auto min-w-0 wrap-anywhere"><strong className="font-semibold">{r.full_name}</strong> <span className="text-sm text-muted">#{r.member_no}</span></p>
              <span className="text-sm whitespace-nowrap text-muted">{r.time}</span>
            </li>
          ))}
        </ul>
        {!rows.length && <p className="empty">Nobody has checked in yet today.</p>}
      </section>
    </>
  );
}
