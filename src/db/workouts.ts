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

export function hasWorkoutOn(day: Day): boolean {
  const workout = db
    .select({ id: workouts.id })
    .from(workouts)
    .where(and(eq(workouts.date, day), isNotNull(workouts.endedAt)))
    .limit(1)
    .get();
  return workout !== undefined;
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

export type LoggedExercise = {
  exercise: Exercise;
  sets: LoggedSet[];
  /** The records you broke in this workout */
  records: PersonalRecord[];
  /** You had never done it before, so there was no record to break. */
  firstTime: boolean;
};

/** A finished workout, one exercise after the other. */
export function getLoggedExercises(workout: FullWorkout): LoggedExercise[] {
  return byExercise(workout.sets).map((rows) => {
    const { exercise } = rows[0]!;
    const ticked = onlyWithReps(rows);
    const before = getSetsBefore(db, exercise.id, workout.startedAt);
    return {
      exercise,
      sets: ticked,
      records: findRecords(before, ticked),
      firstTime: before.length === 0,
    };
  });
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

/** A new workout with every row filled in. `saveSession` puts it in the database. */
export function createSession({ exercises, ...workout }: WorkoutToStart): Session {
  return {
    id: newId(),
    ...workout,
    startedAt: Date.now(),
    exercises: exercises.map(toSessionExercise),
    rest: null,
  };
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

/** Writes what changed between the two, and nothing else. `before` is null for a new workout. */
export function saveSession(before: Session | null, after: Session) {
  db.transaction((tx) => {
    if (!before) {
      tx.insert(workouts).values(toWorkoutRow(after)).run();
    } else if (before.rest !== after.rest) {
      const { restStartedAt, restEndsAt } = toWorkoutRow(after);
      tx.update(workouts)
        .set({ restStartedAt, restEndsAt })
        .where(eq(workouts.id, after.id))
        .run();
    }
    saveRows(tx, before ? toRows(before) : [], toRows(after));
  });
}

/** Ends the workout. Only ticked sets stay: history shows what you did, not what you planned. */
export function finishWorkout(session: Session, endedAt: number) {
  const startedAt = new Date(session.startedAt);
  const exercises = session.exercises
    .map((item) => ({ ...item, sets: item.sets.filter(isDone) }))
    .filter((item) => item.sets.length > 0);
  const done: Session = { ...session, exercises, rest: null };

  db.transaction((tx) => {
    const recordSets = exercises.flatMap(({ exercise, sets: ticked }) =>
      findRecords(getSetsBefore(tx, exercise.id, startedAt), ticked).map(
        ({ setIndex }) => ticked[setIndex]!.id,
      ),
    );

    // Everything once more, not only the changes. If saving failed earlier, this repairs it.
    const end = { endedAt: new Date(endedAt), volume: totalsOf(done).volume };
    tx.insert(workouts)
      .values({ ...toWorkoutRow(done), ...end })
      .onConflictDoUpdate({
        target: workouts.id,
        set: { ...end, restStartedAt: null, restEndsAt: null },
      })
      .run();
    tx.delete(sets).where(eq(sets.workoutId, session.id)).run();
    saveRows(tx, [], toRows(done));
    if (recordSets.length > 0) {
      tx.update(sets).set({ isPr: true }).where(inArray(sets.id, recordSets)).run();
    }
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

function toWorkoutRow({ id, planDayId, name, isComeback, startedAt, rest }: Session) {
  const start = new Date(startedAt);
  return {
    id,
    planDayId,
    name,
    isComeback,
    date: toDay(start),
    startedAt: start,
    restStartedAt: rest && new Date(rest.startedAt),
    restEndsAt: rest && new Date(rest.endsAt),
  };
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
