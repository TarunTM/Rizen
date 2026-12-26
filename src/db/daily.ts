import { and, asc, between, desc, isNotNull, or } from 'drizzle-orm';

import { db } from '@/db/client';
import { dailyLog } from '@/db/schema';
import { getUser } from '@/db/user';
import { stepsOf, type DayValue } from '@/lib/daily';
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

/** `value` is what we show, `typed` only what you filled in yourself. */
export type DaySteps = DayValue & { typed: number | null };

/** Your steps, for the days that have them, oldest first */
export function getSteps(from: Day, to: Day): DaySteps[] {
  return db
    .select({ day: dailyLog.day, typed: dailyLog.steps, counted: dailyLog.stepsCounted })
    .from(dailyLog)
    .where(
      and(
        between(dailyLog.day, from, to),
        or(isNotNull(dailyLog.steps), isNotNull(dailyLog.stepsCounted)),
      ),
    )
    .orderBy(asc(dailyLog.day))
    .all()
    .map(({ day, typed, counted }) => ({ day, typed, value: stepsOf(typed, counted)! }));
}

/** What your phone counted. Tells if anything is different from last time. */
export function saveCountedSteps(days: DayValue[]): boolean {
  return db.transaction((tx) => {
    const saved = new Map(
      tx
        .select({ day: dailyLog.day, counted: dailyLog.stepsCounted })
        .from(dailyLog)
        .all()
        .map(({ day, counted }) => [day, counted]),
    );
    const changed = days.filter(({ day, value }) => saved.get(day) !== value);
    for (const { day, value } of changed) {
      const change = { stepsCounted: value };
      tx.insert(dailyLog)
        .values({ day, ...change })
        .onConflictDoUpdate({ target: dailyLog.day, set: change })
        .run();
    }
    return changed.length > 0;
  });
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
