import type { Exercise } from '@/db/schema';
import { toDay, type Day } from '@/lib/date';
import type { LoggedSet } from '@/lib/pr';

export type SessionSet = {
  id: string;
  /** In kg. Empty for only your own body, or if you haven't picked one yet. */
  weight: number | null;
  reps: number;
  /** When you ticked it, null if it isn't done yet */
  doneAt: number | null;
};

export type SessionExercise = {
  exercise: Exercise;
  restSec: number;
  sets: SessionSet[];
  /** The sets you did last time, in order. Empty the first time. */
  lastTime: LoggedSet[];
};

/**
 * The workout you are doing right now. An exercise is in it only once, so its id finds it.
 * None of the functions here change the session they get. They return a new one, and leave the
 * parts that stay the same alone, so only those are drawn and saved again.
 */
export type Session = {
  id: string;
  /** Null for a workout without a plan */
  planDayId: string | null;
  name: string;
  startedAt: number;
  /** The day it counts for: the one on your phone when you started. */
  date: Day;
  isComeback: boolean;
  exercises: SessionExercise[];
  /** The running rest timer. Two moments, so it stays right while the app is closed. */
  rest: { startedAt: number; endsAt: number } | null;
};

export const DEFAULT_SETS = 3;
export const DEFAULT_REPS = 10;
export const DEFAULT_REST_SEC = 90;
export const MAX_SETS = 20;

// ───────────────────────── Before you start ─────────────────────────

/**
 * What the rows show before you type anything: the same as last time. Rows you didn't do last time
 * come from the plan.
 */
export function prefillSets(
  planned: { weight: number | null; reps: number }[],
  lastTime: LoggedSet[],
): LoggedSet[] {
  return planned.map(
    ({ weight, reps }, index) =>
      lastTime[index] ?? { weight: weight ?? lastTime.at(-1)?.weight ?? null, reps },
  );
}

const SECONDS_PER_SET = 45;
/** Walking to the next machine, loading it and warming up */
const SECONDS_TO_SET_UP = 180;

/** Roughly how long a workout takes, in steps of 5 minutes. 0 if it has no exercises yet. */
export function estimateMinutes(exercises: { restSec: number; sets: unknown[] }[]): number {
  if (exercises.length === 0) return 0;
  const seconds = exercises.reduce(
    (total, { restSec, sets }) =>
      total + sets.length * (SECONDS_PER_SET + restSec) - restSec + SECONDS_TO_SET_UP,
    0,
  );
  return Math.max(5, Math.round(seconds / 60 / 5) * 5);
}

/** The name of a workout without a plan */
export function emptyWorkoutName(now: Date): string {
  const hour = now.getHours();
  if (hour < 5 || hour >= 21) return 'Night Workout';
  if (hour < 12) return 'Morning Workout';
  return hour < 17 ? 'Afternoon Workout' : 'Evening Workout';
}

// ───────────────────────── Looking things up ─────────────────────────

export const isDone = (set: SessionSet) => set.doneAt !== null;

export function findExercise(session: Session, exerciseId: string): SessionExercise | undefined {
  return session.exercises.find(({ exercise }) => exercise.id === exerciseId);
}

const exerciseOfSet = (session: Session, setId: string) =>
  session.exercises.find(({ sets }) => sets.some((set) => set.id === setId));

const allSets = (session: Session) => session.exercises.flatMap(({ sets }) => sets);

export const findSet = (session: Session, setId: string) =>
  allSets(session).find((set) => set.id === setId);

export type SessionTotals = { done: number; total: number; volume: number };

/** Ticked sets, all sets, and the kilos you lifted so far. */
export function totalsOf(session: Session): SessionTotals {
  const sets = allSets(session);
  const done = sets.filter(isDone);
  return {
    done: done.length,
    total: sets.length,
    volume: done.reduce((sum, { weight, reps }) => sum + (weight ?? 0) * reps, 0),
  };
}

function lastTicked(session: Session): SessionSet | undefined {
  return allSets(session)
    .filter(isDone)
    .sort((a, b) => a.doneAt! - b.doneAt!)
    .at(-1);
}

export type NextSet = { item: SessionExercise; set: SessionSet; number: number };

/**
 * The first set that isn't ticked: in this exercise, then in the ones after it, then in any you
 * skipped earlier.
 */
export function nextSet(session: Session, exerciseId: string | null): NextSet | null {
  const from = Math.max(
    session.exercises.findIndex(({ exercise }) => exercise.id === exerciseId),
    0,
  );
  const inOrder = [...session.exercises.slice(from), ...session.exercises.slice(0, from)];

  for (const item of inOrder) {
    const index = item.sets.findIndex((set) => !isDone(set));
    if (index >= 0) return { item, set: item.sets[index]!, number: index + 1 };
  }
  return null;
}

/** Where you are: the exercise with your next set. Also right after the app was closed. */
export function currentExerciseId(session: Session): string | null {
  const last = lastTicked(session);
  const from = last ? (exerciseOfSet(session, last.id)?.exercise.id ?? null) : null;
  return (nextSet(session, from)?.item ?? session.exercises.at(-1))?.exercise.id ?? null;
}

/** Without a ticked set for this long, you have most likely left the gym. */
const FORGOTTEN_AFTER_MS = 60 * 60 * 1000;

/** Nobody rests this long. What you do after it is another workout. */
const OVER_AFTER_MS = 3 * 60 * 60 * 1000;

/** The last time something happened: a ticked set, or the start. */
export function lastActivity(session: Session): number {
  return lastTicked(session)?.doneAt ?? session.startedAt;
}

/** `keptAt` is when you last told us that you are still training. */
export function isForgotten(session: Session, now: number, keptAt = 0): boolean {
  return now - Math.max(lastActivity(session), keptAt) > FORGOTTEN_AFTER_MS;
}

export function isOver(session: Session, now: number): boolean {
  return now - lastActivity(session) > OVER_AFTER_MS;
}

/** The end of the workout. If you forgot to finish it, that is your last set, not now. */
export function endOf(session: Session, now: number): number {
  return isForgotten(session, now) ? lastActivity(session) : now;
}

/** You opened the workout hours ago, but only start now. So the time does too, and the day. */
export function startAgain(session: Session, now: Date, isComeback: boolean): Session {
  const isNamedAfterTime =
    session.planDayId === null && session.name === emptyWorkoutName(new Date(session.startedAt));
  return {
    ...session,
    name: isNamedAfterTime ? emptyWorkoutName(now) : session.name,
    startedAt: now.getTime(),
    date: toDay(now),
    isComeback,
  };
}

// ───────────────────────── Sets ─────────────────────────

function changeExercise(
  session: Session,
  exerciseId: string,
  change: (item: SessionExercise) => SessionExercise,
): Session {
  return {
    ...session,
    exercises: session.exercises.map((item) =>
      item.exercise.id === exerciseId ? change(item) : item,
    ),
  };
}

export function changeSet(
  session: Session,
  setId: string,
  change: Partial<Omit<SessionSet, 'id'>>,
): Session {
  const item = exerciseOfSet(session, setId);
  if (!item) return session;
  return changeExercise(session, item.exercise.id, (old) => ({
    ...old,
    sets: old.sets.map((set) => (set.id === setId ? { ...set, ...change } : set)),
  }));
}

/** Ticks a set and starts the rest timer, unless it was the last one of the workout. */
export function tickSet(session: Session, setId: string, now: number): Session {
  const item = exerciseOfSet(session, setId);
  if (!item) return session;

  const ticked = changeSet(session, setId, { doneAt: now });
  const more = nextSet(ticked, item.exercise.id) !== null;
  return { ...ticked, rest: more ? { startedAt: now, endsAt: now + item.restSec * 1000 } : null };
}

export function untickSet(session: Session, setId: string): Session {
  // The timer belongs to the set you ticked last. Correcting an older one leaves it running.
  const restIsOver = lastTicked(session)?.id === setId;
  const unticked = changeSet(session, setId, { doneAt: null });
  return restIsOver ? { ...unticked, rest: null } : unticked;
}

/**
 * After changing the weight of one set: the sets right after it that had the same weight follow.
 * Three sets of 60 become three of 62.5 in one go. Ticked sets, and sets with a weight of their
 * own, stay as they are.
 */
export function followWeight(session: Session, setId: string, oldWeight: number | null): Session {
  const item = exerciseOfSet(session, setId);
  const index = item?.sets.findIndex((set) => set.id === setId) ?? -1;
  const changed = item?.sets[index];
  if (!item || !changed || changed.weight === oldWeight) return session;

  const after = item.sets.slice(index + 1);
  const stop = after.findIndex((set) => isDone(set) || set.weight !== oldWeight);
  const followers = new Set((stop < 0 ? after : after.slice(0, stop)).map((set) => set.id));
  if (followers.size === 0) return session;

  return changeExercise(session, item.exercise.id, (old) => ({
    ...old,
    sets: old.sets.map((set) =>
      followers.has(set.id) ? { ...set, weight: changed.weight } : set,
    ),
  }));
}

/** One more set, as last time, or else the same as the set before it. */
export function addSet(session: Session, exerciseId: string, id: string): Session {
  return changeExercise(session, exerciseId, (item) => {
    if (item.sets.length >= MAX_SETS) return item;
    const { weight, reps } = item.lastTime[item.sets.length] ??
      item.sets.at(-1) ?? { weight: null, reps: DEFAULT_REPS };
    return { ...item, sets: [...item.sets, { id, weight, reps, doneAt: null }] };
  });
}

/** Ticked sets can't disappear this way, and one set always stays: else remove the exercise. */
export function canRemoveSet({ sets }: SessionExercise): boolean {
  return sets.length > 1 && !sets.every(isDone);
}

/** Takes away the last set that isn't ticked. */
export function removeSet(session: Session, exerciseId: string): Session {
  return changeExercise(session, exerciseId, (item) => {
    if (!canRemoveSet(item)) return item;
    const index = item.sets.findLastIndex((set) => !isDone(set));
    return { ...item, sets: item.sets.filter((_, i) => i !== index) };
  });
}

// ───────────────────────── Exercises ─────────────────────────

export function addExercises(session: Session, items: SessionExercise[]): Session {
  const added = items.filter(({ exercise }) => !findExercise(session, exercise.id));
  return added.length === 0
    ? session
    : { ...session, exercises: [...session.exercises, ...added] };
}

export function removeExercise(session: Session, exerciseId: string): Session {
  return {
    ...session,
    exercises: session.exercises.filter(({ exercise }) => exercise.id !== exerciseId),
  };
}

/** One place up (-1) or down (1). */
export function moveExercise(session: Session, exerciseId: string, step: -1 | 1): Session {
  const from = session.exercises.findIndex(({ exercise }) => exercise.id === exerciseId);
  const moved = session.exercises[from];
  const neighbour = session.exercises[from + step];
  if (!moved || !neighbour) return session;

  const exercises = [...session.exercises];
  exercises[from] = neighbour;
  exercises[from + step] = moved;
  return { ...session, exercises };
}

/**
 * Puts another exercise in this place. If you already ticked sets, those stay with the old
 * exercise, and the new one comes right after it with the sets that were left.
 */
export function swapExercise(
  session: Session,
  exerciseId: string,
  replacement: SessionExercise,
): Session {
  if (findExercise(session, replacement.exercise.id)) return session;
  return {
    ...session,
    exercises: session.exercises.flatMap((item) => {
      if (item.exercise.id !== exerciseId) return [item];
      const done = item.sets.filter(isDone);
      return done.length > 0 ? [{ ...item, sets: done }, replacement] : [replacement];
    }),
  };
}

export function changeRest(session: Session, exerciseId: string, restSec: number): Session {
  return changeExercise(session, exerciseId, (item) => ({ ...item, restSec }));
}

// ───────────────────────── Rest timer ─────────────────────────

export function extendRest(session: Session, seconds: number): Session {
  if (!session.rest) return session;
  const { startedAt, endsAt } = session.rest;
  return { ...session, rest: { startedAt, endsAt: endsAt + seconds * 1000 } };
}

export function stopRest(session: Session): Session {
  return session.rest ? { ...session, rest: null } : session;
}
