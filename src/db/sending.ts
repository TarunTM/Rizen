import { and, asc, eq, inArray, isNotNull, isNull, ne, or } from 'drizzle-orm';

import { db } from '@/db/client';
import { workouts } from '@/db/schema';
import { getUser, updateUser } from '@/db/user';

/** For an account that may have none of them yet */
export function markAllUnsent() {
  db.update(workouts).set({ sentAt: null }).run();
}

/** From now on this phone belongs to this account. What it has not received yet will be sent. */
export function sendToAccount(accountId: string) {
  if (getUser().accountId === accountId) return;
  updateUser({ accountId });
}

/** Finished workouts your account doesn't have, or only an older version of. The oldest first. */
export function getUnsentIds(): string[] {
  return db
    .select({ id: workouts.id })
    .from(workouts)
    .where(
      and(
        isNotNull(workouts.endedAt),
        or(isNull(workouts.sentAt), ne(workouts.sentAt, workouts.changedAt)),
      ),
    )
    .orderBy(asc(workouts.startedAt))
    .all()
    .map(({ id }) => id);
}

export type WorkoutToSend = ReturnType<typeof getWorkoutsToSend>[number];

/** As rows for the server, with the version we are sending */
export function getWorkoutsToSend(ids: string[]) {
  return db.query.workouts
    .findMany({ where: inArray(workouts.id, ids), with: { sets: true } })
    .sync()
    .map(({ sets, changedAt, ...workout }) => ({
      changedAt,
      row: {
        id: workout.id,
        plan_day_id: workout.planDayId,
        name: workout.name,
        date: workout.date,
        started_at: workout.startedAt.toISOString(),
        // The clock of a phone can be set back during a workout.
        ended_at: new Date(Math.max(+workout.endedAt!, +workout.startedAt)).toISOString(),
        volume: workout.volume,
        xp: workout.xp,
        xp_parts: workout.xpParts,
        is_comeback: workout.isComeback,
        rating: workout.rating,
        notes: workout.notes,
        sets: sets
          .sort((a, b) => a.position - b.position || a.setNo - b.setNo)
          .map(({ exerciseId, position, setNo, weight, reps, isPr, restSec, doneAt }) => ({
            exerciseId,
            position,
            setNo,
            weight,
            reps,
            isPr,
            restSec,
            doneAt: doneAt?.getTime() ?? null,
          })),
      },
    }));
}

/** If you changed it while it was on its way, `changedAt` is newer and it goes once more. */
export function markSent(sent: WorkoutToSend[]) {
  db.transaction((tx) => {
    for (const { row, changedAt } of sent) {
      tx.update(workouts).set({ sentAt: changedAt }).where(eq(workouts.id, row.id)).run();
    }
  });
}
