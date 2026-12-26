import { and, asc, between, desc, isNotNull } from 'drizzle-orm';

import { db } from '@/db/client';
import { dailyLog } from '@/db/schema';
import { getUser } from '@/db/user';
import type { DayValue } from '@/lib/daily';
import { addDays, type Day } from '@/lib/date';

/** Your weight in kg, for the days that have one, oldest first */
export function getWeights(from: Day, to: Day): DayValue[] {
  return db
    .select({ day: dailyLog.day, weight: dailyLog.weight })
    .from(dailyLog)
    .where(and(between(dailyLog.day, from, to), isNotNull(dailyLog.weight)))
    .orderBy(asc(dailyLog.day))
    .all()
    .map(({ day, weight }) => ({ day, value: weight! }));
}

/** However long ago that was */
export function getLastWeight(): DayValue | undefined {
  const last = db
    .select({ day: dailyLog.day, weight: dailyLog.weight })
    .from(dailyLog)
    .where(isNotNull(dailyLog.weight))
    .orderBy(desc(dailyLog.day))
    .limit(1)
    .get();
  return last && { day: last.day, value: last.weight! };
}

/** Your steps, for the days that have them, oldest first */
export function getSteps(from: Day, to: Day): DayValue[] {
  return db
    .select({ day: dailyLog.day, steps: dailyLog.steps })
    .from(dailyLog)
    .where(and(between(dailyLog.day, from, to), isNotNull(dailyLog.steps)))
    .orderBy(asc(dailyLog.day))
    .all()
    .map(({ day, steps }) => ({ day, value: steps! }));
}

/** Changes one number and leaves the other one of that day alone. Null takes it away. */
export function saveDay(
  day: Day,
  change: { weight: number | null } | { steps: number | null },
) {
  db.insert(dailyLog)
    .values({ day, ...change })
    .onConflictDoUpdate({ target: dailyLog.day, set: change })
    .run();
}

/** The average needs a week more than the 30 days we draw. */
const DAYS_FOR_LINE = 37;

/** For the two cards on Home */
export function readDailyNumbers(today: Day) {
  return {
    weights: getWeights(addDays(today, 1 - DAYS_FOR_LINE), today),
    lastWeight: getLastWeight(),
    steps: getSteps(today, today)[0]?.value ?? null,
    stepGoal: getUser().stepGoal,
  };
}

export type DailyNumbers = ReturnType<typeof readDailyNumbers>;
