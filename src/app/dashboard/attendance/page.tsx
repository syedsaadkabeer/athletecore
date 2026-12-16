import CheckInForm from "@/components/CheckInForm";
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
      <h1 className="mb-6 text-2xl">Mark attendance</h1>
      <CheckInForm />
      <h2 className="mb-2 font-bold">Present today ({rows.length})</h2>
      <ul className="bg-white">
        {rows.map((r) => (
          <li key={r.id} className="flex gap-3 border-b p-3">
            <span className="badge badge-paid">P</span>
            <strong className="mr-auto">{r.full_name} <span className="font-normal text-[#77798f]">#{r.member_no}</span></strong>
            <span className="text-[#77798f]">{r.time}</span>
          </li>
        ))}
      </ul>
      {!rows.length && <p className="bg-white p-6 text-center text-[#77798f]">Nobody has checked in yet today.</p>}
    </>
  );
}