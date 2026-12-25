import { asc, eq, gte, isNotNull } from 'drizzle-orm';

import { db, type Transaction } from '@/db/client';
import { plans, restSchedule, workouts } from '@/db/schema';
import { addDays, mondayOf, toDay, type Day } from '@/lib/date';
import { getStreak, type Schedule } from '@/lib/streak';

function getSchedule(tx: Transaction | typeof db): Schedule {
  return tx.select().from(restSchedule).orderBy(asc(restSchedule.from)).all();
}

/** Every day with a finished workout */
function getTrainedDays(tx: Transaction | typeof db): Set<Day> {
  const rows = tx
    .selectDistinct({ day: workouts.date })
    .from(workouts)
    .where(isNotNull(workouts.endedAt))
    .all();
  return new Set(rows.map(({ day }) => day));
}

/** The streak, and what it was worked out from */
export function readStreak(today: Day) {
  const schedule = getSchedule(db);
  const trained = getTrainedDays(db);
  return { schedule, trained, streak: getStreak(schedule, trained, today) };
}

const isSame = (a: number[] | null, b: number[] | null) =>
  a === null || b === null ? a === b : [...a].sort().join() === [...b].sort().join();

/**
 * Notes the rest days of your current plan if they changed. During a streak they count from next
 * Monday, so switching plans can't save or break a week that is under way. Without a streak, or for
 * your first plan, they count from today.
 */
export function updateSchedule(tx: Transaction, today = toDay(new Date())) {
  const plan = tx
    .select({ restDays: plans.restDays })
    .from(plans)
    .where(eq(plans.isCurrent, true))
    .get();
  const restDays = plan?.restDays ?? null;

  const before = getSchedule(tx);
  if (isSame(before.at(-1)?.restDays ?? null, restDays)) return;

  const { current } = getStreak(before, getTrainedDays(tx), today);
  const from = current > 0 ? addDays(mondayOf(today), 7) : today;

  // Changed your mind before Monday? Then only the last choice counts.
  tx.delete(restSchedule).where(gte(restSchedule.from, from)).run();
  const running = before.findLast((entry) => entry.from < from);
  if (isSame(running?.restDays ?? null, restDays)) return;
  tx.insert(restSchedule).values({ from, restDays }).run();
}
