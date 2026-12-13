import { db } from "@/lib/db";
import type { Session } from "@/lib/auth";

export async function logActivity(session: Session, action: string) {
  await db.query(
    `INSERT INTO activity_logs (gym_id, actor_name, action)
     VALUES ($1, COALESCE(
       (SELECT name || ' (@' || username || ')' FROM managers WHERE id=$2 AND gym_id=$1), $3), $4)`,
    [session.gymId, session.managerId, `${session.name} (admin)`, action]
  );
}