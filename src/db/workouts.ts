import { and, asc, count, desc, eq, inArray, isNotNull, isNull, lt, sql } from 'drizzle-orm';

import { db, type Transaction } from '@/db/client';
import { getLastDoneDay, getPlan } from '@/db/plans';
import { plans, sets, workouts, type Exercise } from '@/db/schema';
import { addDays, mondayOf, toDay, type Day } from '@/lib/date';
import { planProgress } from '@/lib/planProgress';
import { findRecords, type LoggedSet, type PersonalRecord } from '@/lib/pr';
import {
  isDone,
  prefillSets,
  totalsOf,
  type Session,
  type SessionExercise,
} from '@/lib/session';

// ───────────────────────── Reading ─────────────────────────

/** The plan you follow and the day you do next. Null if you haven't picked a plan. */
export function getNextWorkout() {
  const current = db
    .select({ id: plans.id })
    .from(plans)
    .where(eq(plans.isCurrent, true))
    .get();
  const plan = current && getPlan(current.id);
  if (!plan) return null;

  const { next } = planProgress(getLastDoneDay(plan.id), plan.days.length);
  const day = plan.days[next];
  return day ? { plan, day } : null;
}

export type NextWorkout = NonNullable<ReturnType<typeof getNextWorkout>>;

/** Finished workouts in the week (Monday to Sunday) of this day */
export function countWorkoutsInWeek(day: Day): number {
  const monday = mondayOf(day);
  return (
    db
      .select({ count: count() })
      .from(workouts)
      .where(
        and(
          isNotNull(workouts.endedAt),
          sql`${workouts.date} BETWEEN ${monday} AND ${addDays(monday, 6)}`,
        ),
      )
      .get()?.count ?? 0
  );
}

/** One workout with its sets, in the order you did them. */
export function getWorkout(id: string) {
  return db.query.workouts
    .findFirst({
      where: eq(workouts.id, id),
      with: {
        sets: { orderBy: [asc(sets.position), asc(sets.setNo)], with: { exercise: true } },
      },
    })
    .sync();
}

export type FullWorkout = NonNullable<ReturnType<typeof getWorkout>>;

/** Everything you ever lifted in one exercise before this moment. Equal sets count once. */
function getSetsBefore(tx: Transaction | typeof db, exerciseId: string, startedAt: Date) {
  return onlyWithReps(
    tx
      .selectDistinct({ weight: sets.weight, reps: sets.reps })
      .from(sets)
      .innerJoin(workouts, eq(sets.workoutId, workouts.id))
      .where(
        and(
          eq(sets.exerciseId, exerciseId),
          eq(sets.done, true),
          isNotNull(workouts.endedAt),
          lt(workouts.startedAt, startedAt),
        ),
      )
      .all(),
  );
}

export type ExerciseRecords = { exercise: Exercise; records: PersonalRecord[] };

/** The records you broke in this workout, for each exercise that has any. */
export function getRecordsOf(workout: FullWorkout): ExerciseRecords[] {
  return byExercise(workout.sets)
    .map((rows) => ({
      exercise: rows[0]!.exercise,
      records: findRecords(
        getSetsBefore(db, rows[0]!.exerciseId, workout.startedAt),
        onlyWithReps(rows),
      ),
    }))
    .filter(({ records }) => records.length > 0);
}

/** Splits rows that are sorted by exercise into one list for each exercise. */
export function byExercise<Row extends { position: number }>(rows: Row[]): Row[][] {
  const groups: Row[][] = [];
  for (const row of rows) {
    const group = groups.at(-1);
    if (group && group[0]!.position === row.position) group.push(row);
    else groups.push([row]);
  }
  return groups;
}

/** The database allows a set without reps, but a ticked one always has them. */
function onlyWithReps(rows: { weight: number | null; reps: number | null }[]): LoggedSet[] {
  return rows.flatMap(({ weight, reps }) => (reps === null ? [] : [{ weight, reps }]));
}

/** Your sets the last time you did this exercise, in whatever workout that was. */
function getLastTime(exerciseId: string): LoggedSet[] {
  const last = db
    .select({ id: sets.workoutId })
    .from(sets)
    .innerJoin(workouts, eq(sets.workoutId, workouts.id))
    .where(and(eq(sets.exerciseId, exerciseId), eq(sets.done, true), isNotNull(workouts.endedAt)))
    .orderBy(desc(workouts.startedAt))
    .limit(1)
    .get();
  if (!last) return [];

  return onlyWithReps(
    db
      .select({ weight: sets.weight, reps: sets.reps })
      .from(sets)
      .where(
        and(eq(sets.workoutId, last.id), eq(sets.exerciseId, exerciseId), eq(sets.done, true)),
      )
      .orderBy(asc(sets.position), asc(sets.setNo))
      .all(),
  );
}

// ───────────────────────── The workout in progress ─────────────────────────

/** The same kind of id SQLite makes itself (see schema.ts). */
export function newId(): string {
  return db.get<{ id: string }>(sql`SELECT lower(hex(randomblob(16))) AS id`).id;
}

/** An exercise ready to log: filled in as last time, or else as planned. */
export function toSessionExercise({
  exercise,
  restSec,
  sets: planned,
}: {
  exercise: Exercise;
  restSec: number;
  sets: LoggedSet[];
}): SessionExercise {
  const lastTime = getLastTime(exercise.id);
  return {
    exercise,
    restSec,
    lastTime,
    sets: prefillSets(planned, lastTime).map(({ weight, reps }) => ({
      id: newId(),
      weight,
      reps,
      doneAt: null,
    })),
  };
}

type WorkoutToStart = {
  planDayId: string | null;
  name: string;
  isComeback: boolean;
  exercises: { exercise: Exercise; restSec: number; sets: LoggedSet[] }[];
};

/** Saves the workout right away, so it is there even if the app closes a second later. */
export function startWorkout({ exercises, ...workout }: WorkoutToStart): Session {
  const now = new Date();
  const session: Session = {
    id: newId(),
    ...workout,
    startedAt: now.getTime(),
    exercises: exercises.map(toSessionExercise),
    rest: null,
  };

  db.transaction((tx) => {
    tx.insert(workouts)
      .values({ id: session.id, ...workout, date: toDay(now), startedAt: now })
      .run();
    saveRows(tx, [], toRows(session));
  });
  return session;
}

/** The workout you didn't finish yet, also after the phone closed the app. */
export function getActiveSession(): Session | null {
  const workout = db.query.workouts
    .findFirst({
      where: isNull(workouts.endedAt),
      orderBy: desc(workouts.startedAt),
      with: {
        sets: { orderBy: [asc(sets.position), asc(sets.setNo)], with: { exercise: true } },
      },
    })
    .sync();
  if (!workout) return null;

  const { restStartedAt, restEndsAt } = workout;
  return {
    id: workout.id,
    planDayId: workout.planDayId,
    name: workout.name,
    startedAt: workout.startedAt.getTime(),
    isComeback: workout.isComeback,
    exercises: byExercise(workout.sets).map((rows) => ({
      exercise: rows[0]!.exercise,
      restSec: rows[0]!.restSec,
      lastTime: getLastTime(rows[0]!.exerciseId),
      sets: rows.map(({ id, weight, reps, doneAt }) => ({
        id,
        weight,
        reps: reps ?? 0,
        doneAt: doneAt?.getTime() ?? null,
      })),
    })),
    rest:
      restStartedAt && restEndsAt
        ? { startedAt: restStartedAt.getTime(), endsAt: restEndsAt.getTime() }
        : null,
  };
}

/** Writes what changed between the two, and nothing else. */
export function saveSession(before: Session, after: Session) {
  db.transaction((tx) => {
    saveRows(tx, toRows(before), toRows(after));
    if (before.rest !== after.rest) {
      tx.update(workouts)
        .set({
          restStartedAt: after.rest && new Date(after.rest.startedAt),
          restEndsAt: after.rest && new Date(after.rest.endsAt),
        })
        .where(eq(workouts.id, after.id))
        .run();
    }
  });
}

/** Ends the workout. Only ticked sets stay: history shows what you did, not what you planned. */
export function finishWorkout(session: Session, endedAt: number) {
  const startedAt = new Date(session.startedAt);
  const exercises = session.exercises
    .map((item) => ({ ...item, sets: item.sets.filter(isDone) }))
    .filter((item) => item.sets.length > 0);
  const done: Session = { ...session, exercises };

  db.transaction((tx) => {
    const recordSets = exercises.flatMap(({ exercise, sets: ticked }) =>
      findRecords(getSetsBefore(tx, exercise.id, startedAt), ticked).map(
        ({ setIndex }) => ticked[setIndex]!.id,
      ),
    );

    // Everything once more, not only the changes. If saving failed earlier, this repairs it.
    tx.delete(sets).where(eq(sets.workoutId, session.id)).run();
    saveRows(tx, [], toRows(done));
    if (recordSets.length > 0) {
      tx.update(sets).set({ isPr: true }).where(inArray(sets.id, recordSets)).run();
    }
    tx.update(workouts)
      .set({
        endedAt: new Date(endedAt),
        volume: totalsOf(done).volume,
        restStartedAt: null,
        restEndsAt: null,
      })
      .where(eq(workouts.id, session.id))
      .run();
  });
}

/** Removes a workout with all its sets. */
export function deleteWorkout(id: string) {
  db.delete(workouts).where(eq(workouts.id, id)).run();
}

/** What you can add on the summary, after the workout is saved. */
export function reviewWorkout(id: string, review: { rating?: number | null; notes?: string | null }) {
  db.update(workouts).set(review).where(eq(workouts.id, id)).run();
}

type SetRow = Required<
  Pick<
    typeof sets.$inferInsert,
    | 'id'
    | 'workoutId'
    | 'exerciseId'
    | 'position'
    | 'setNo'
    | 'weight'
    | 'reps'
    | 'done'
    | 'doneAt'
    | 'restSec'
  >
>;

/** The session as rows of the sets table */
function toRows(session: Session): SetRow[] {
  return session.exercises.flatMap(({ exercise, restSec, sets: items }, position) =>
    items.map(({ id, weight, reps, doneAt }, index) => ({
      id,
      workoutId: session.id,
      exerciseId: exercise.id,
      position,
      setNo: index + 1,
      weight,
      reps,
      done: doneAt !== null,
      doneAt: doneAt === null ? null : new Date(doneAt),
      restSec,
    })),
  );
}

function saveRows(tx: Transaction, before: SetRow[], after: SetRow[]) {
  const old = new Map(before.map((row) => [row.id, JSON.stringify(row)]));

  for (const row of after) {
    if (old.get(row.id) !== JSON.stringify(row)) {
      const { id, ...values } = row;
      tx.insert(sets).values(row).onConflictDoUpdate({ target: sets.id, set: values }).run();
    }
    old.delete(row.id);
  }

  // What is left was removed.
  if (old.size > 0) {
    tx.delete(sets)
      .where(inArray(sets.id, [...old.keys()]))
      .run();
  }
}
