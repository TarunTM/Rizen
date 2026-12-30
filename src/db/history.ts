import {
  and,
  asc,
  between,
  count,
  countDistinct,
  desc,
  eq,
  gt,
  gte,
  isNotNull,
  isNull,
  lt,
  max,
  min,
  sql,
} from 'drizzle-orm';

import { db } from '@/db/client';
import { exercises, sets, workouts, type Exercise } from '@/db/schema';
import type { Day } from '@/lib/date';
import type { Muscle } from '@/lib/muscles';
import { bestOf, topSet, type LoggedSet } from '@/lib/pr';
import { MIN_MINUTES, MIN_SETS } from '@/lib/xp';

const isFinished = isNotNull(workouts.endedAt);

/** One line in a list of workouts. The join brings the sets, to count them. */
const selectSummaries = () =>
  db
    .select({
      id: workouts.id,
      planDayId: workouts.planDayId,
      name: workouts.name,
      date: workouts.date,
      startedAt: workouts.startedAt,
      endedAt: workouts.endedAt,
      volume: workouts.volume,
      xp: workouts.xp,
      isComeback: workouts.isComeback,
      sets: count(sets.id),
      // An exercise counts once, however many of its sets were a record.
      records: sql<number>`count(DISTINCT CASE WHEN ${sets.isPr} THEN ${sets.exerciseId} END)`,
    })
    .from(workouts)
    .leftJoin(sets, eq(sets.workoutId, workouts.id))
    .groupBy(workouts.id)
    .orderBy(desc(workouts.startedAt))
    .$dynamic();

export type WorkoutSummary = ReturnType<typeof getWorkoutsBetween>[number];

/** Finished workouts from the first to the last day, newest first. */
export function getWorkoutsBetween(from: Day, to: Day) {
  return selectSummaries()
    .where(and(isFinished, between(workouts.date, from, to)))
    .all();
}

/** The ones long enough to count for your week. The same rule as `isLongEnough` in lib/xp.ts. */
export function getCounted(from: Day, to: Day) {
  return db
    .select({ id: workouts.id, date: workouts.date, startedAt: workouts.startedAt })
    .from(workouts)
    .innerJoin(sets, eq(sets.workoutId, workouts.id))
    .where(
      and(
        isFinished,
        between(workouts.date, from, to),
        gte(sql`${workouts.endedAt} - ${workouts.startedAt}`, MIN_MINUTES * 60_000),
      ),
    )
    .groupBy(workouts.id)
    .having(gte(count(sets.id), MIN_SETS))
    .all();
}

/** Days with a workout that counts: two on one day are one. */
export const countDays = (from: Day, to: Day): number =>
  new Set(getCounted(from, to).map(({ date }) => date)).size;

/** The day of your first workout, null if there is none yet */
export function getFirstDay(): Day | null {
  return (
    db
      .select({ day: min(workouts.date) })
      .from(workouts)
      .where(isFinished)
      .get()?.day ?? null
  );
}

/** Finished after this moment, the oldest first. `number` is 1 for your very first workout. */
export function getFinishedAfter(moment: Date) {
  const rows = db
    .select({
      planDayId: workouts.planDayId,
      endedAt: workouts.endedAt,
      isComeback: workouts.isComeback,
      xpParts: workouts.xpParts,
    })
    .from(workouts)
    .where(gt(workouts.endedAt, moment))
    .orderBy(asc(workouts.endedAt))
    .all();
  const all = db.select({ count: count() }).from(workouts).where(isFinished).get()!.count;
  return rows.map(({ planDayId, endedAt, isComeback, xpParts }, i) => ({
    endedAt: endedAt!.getTime(),
    number: all - rows.length + i + 1,
    planned: planDayId !== null,
    comeback: isComeback,
    goalReached: xpParts?.some((part) => part.for === 'weekly goal') ?? false,
  }));
}

export function getLastWorkout(): WorkoutSummary | undefined {
  return selectSummaries().where(isFinished).limit(1).get();
}

/** Finished workouts that still have to get their XP, the oldest first */
export function getWorkoutsWithoutXp(): WorkoutSummary[] {
  return selectSummaries()
    .where(and(isFinished, isNull(workouts.xpParts)))
    .all()
    .reverse();
}

/** The same day of your plan, the time before. A workout without a plan has nothing to compare. */
export function getTimeBefore({
  planDayId,
  startedAt,
}: WorkoutSummary): WorkoutSummary | undefined {
  if (planDayId === null) return undefined;
  return selectSummaries()
    .where(and(isFinished, eq(workouts.planDayId, planDayId), lt(workouts.startedAt, startedAt)))
    .limit(1)
    .get();
}

/** The muscles you trained, the one with the most sets first */
export function getMusclesOf(workoutId: string): Muscle[] {
  return db
    .select({ muscle: exercises.muscle })
    .from(sets)
    .innerJoin(exercises, eq(sets.exerciseId, exercises.id))
    .where(eq(sets.workoutId, workoutId))
    .groupBy(exercises.muscle)
    .orderBy(desc(count()), asc(min(sets.position)))
    .all()
    .map(({ muscle }) => muscle);
}

export type RecentRecord = { exercise: Exercise; set: LoggedSet; date: Day; workoutId: string };

/** Your latest records, one for each exercise. */
export function getRecentRecords(limit: number): RecentRecord[] {
  const rows = db
    .select({
      exercise: exercises,
      weight: sets.weight,
      reps: sets.reps,
      date: workouts.date,
      workoutId: workouts.id,
    })
    .from(sets)
    .innerJoin(workouts, eq(sets.workoutId, workouts.id))
    .innerJoin(exercises, eq(sets.exerciseId, exercises.id))
    .where(and(isFinished, eq(sets.isPr, true)))
    // The heaviest set of a workout says the most.
    .orderBy(desc(workouts.startedAt), desc(sets.weight), desc(sets.reps))
    .limit(limit * 10)
    .all();

  const latest = new Map<string, RecentRecord>();
  for (const { exercise, weight, reps, date, workoutId } of rows) {
    if (latest.has(exercise.id)) continue;
    latest.set(exercise.id, { exercise, set: { weight, reps: reps ?? 0 }, date, workoutId });
  }
  return [...latest.values()].slice(0, limit);
}

export type BestSet = {
  exercise: Exercise;
  /** Your heaviest set, or the one with the most reps if you never used weight */
  set: LoggedSet;
  /** An estimate from all your sets. Null without weight, or with only long sets. */
  oneRepMax: number | null;
  /** Where you did that set for the first time */
  workoutId: string;
};

/**
 * Your best set of every exercise you ever did, the exercise you do most often first. SQLite does
 * the counting, so after years of workouts only a few hundred rows come out of it.
 */
export function getBestSets(): BestSet[] {
  const often = db
    .select({ exerciseId: sets.exerciseId, times: countDistinct(sets.workoutId).as('times') })
    .from(sets)
    .innerJoin(workouts, eq(sets.workoutId, workouts.id))
    .where(isFinished)
    .groupBy(sets.exerciseId)
    .as('often');
  const done = db
    .select({ exercise: exercises })
    .from(often)
    .innerJoin(exercises, eq(often.exerciseId, exercises.id))
    .orderBy(desc(often.times), asc(exercises.name))
    .all();

  // Next to a min() or max(), SQLite takes the other columns from the same row. So this is each
  // set you did, with the first workout that had it...
  const different = db
    .select({
      exerciseId: sets.exerciseId,
      weight: sets.weight,
      reps: sets.reps,
      workoutId: sets.workoutId,
      first: min(workouts.startedAt).as('first'),
    })
    .from(sets)
    .innerJoin(workouts, eq(sets.workoutId, workouts.id))
    .where(isFinished)
    .groupBy(sets.exerciseId, sets.weight, sets.reps)
    .as('different');
  // ...and this is the heaviest one for every number of reps.
  const heaviest = db
    .select({
      exerciseId: different.exerciseId,
      reps: different.reps,
      weight: max(different.weight),
      workoutId: different.workoutId,
    })
    .from(different)
    .groupBy(different.exerciseId, different.reps)
    .all()
    .map((set) => ({ ...set, reps: set.reps ?? 0 }));
  const byExercise = new Map<string, typeof heaviest>();
  for (const set of heaviest) {
    const own = byExercise.get(set.exerciseId);
    if (own) own.push(set);
    else byExercise.set(set.exerciseId, [set]);
  }

  return done.map(({ exercise }) => {
    const own = byExercise.get(exercise.id)!;
    const { weight, reps, workoutId } = topSet(own)!;
    return { exercise, set: { weight, reps }, oneRepMax: bestOf(own).oneRepMax, workoutId };
  });
}

/** What badges and Profile count, over all your workouts */
export function getLifetime() {
  const totals = db
    .select({
      workouts: count(),
      comebacks: sql<number>`coalesce(sum(${workouts.isComeback}), 0)`,
    })
    .from(workouts)
    .where(isFinished)
    .get()!;
  const logged = db
    .select({
      // Records in the same exercise count again in another workout, but not twice in the same one.
      records: sql<number>`count(DISTINCT CASE WHEN ${sets.isPr} THEN ${sets.workoutId} || ${sets.exerciseId} END)`,
    })
    .from(sets)
    .innerJoin(workouts, eq(sets.workoutId, workouts.id))
    .where(isFinished)
    .get()!;
  return { ...totals, ...logged };
}
