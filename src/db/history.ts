import {
  and,
  asc,
  between,
  count,
  countDistinct,
  desc,
  eq,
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
import { addDays, mondayOf, type Day } from '@/lib/date';
import type { Muscle } from '@/lib/muscles';
import { bestOf, topSet, type LoggedSet } from '@/lib/pr';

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

/** Everything you ever did, in numbers */
export function getLifetime() {
  const totals = db
    .select({
      workouts: count(),
      comebacks: sql<number>`coalesce(sum(${workouts.isComeback}), 0)`,
      durationMs: sql<number>`coalesce(sum(${workouts.endedAt} - ${workouts.startedAt}), 0)`,
      volume: sql<number>`coalesce(sum(${workouts.volume}), 0)`,
    })
    .from(workouts)
    .where(isFinished)
    .get()!;
  const logged = db
    .select({
      sets: count(),
      // Records in the same exercise count again in another workout, but not twice in the same one.
      records: sql<number>`count(DISTINCT CASE WHEN ${sets.isPr} THEN ${sets.workoutId} || ${sets.exerciseId} END)`,
    })
    .from(sets)
    .innerJoin(workouts, eq(sets.workoutId, workouts.id))
    .where(isFinished)
    .get()!;
  return { ...totals, ...logged };
}

export type WeekVolume = { monday: Day; volume: number };

/** Kilos lifted in each of the last weeks, this week last. */
export function getWeeklyVolumes(today: Day, weeks: number): WeekVolume[] {
  const first = addDays(mondayOf(today), -7 * (weeks - 1));
  const byWeek = new Map<Day, number>();

  const rows = db
    .select({ date: workouts.date, volume: workouts.volume })
    .from(workouts)
    .where(and(isFinished, gte(workouts.date, first)))
    .all();
  for (const { date, volume } of rows) {
    const monday = mondayOf(date);
    byWeek.set(monday, (byWeek.get(monday) ?? 0) + volume);
  }

  return Array.from({ length: weeks }, (_, index) => {
    const monday = addDays(first, 7 * index);
    return { monday, volume: byWeek.get(monday) ?? 0 };
  });
}
