import type { Exercise, Goal } from '@/db/schema';
import {
  MAX_WORKOUT_DAYS,
  MIN_WORKOUT_DAYS,
  suggestRestDays,
  toWorkoutDays,
  WEEKDAYS,
} from '@/lib/week';

export type DraftSet = {
  reps: number;
  /** In kg. Empty until the user picks one. */
  weight: number | null;
};

export type DraftExercise = { exercise: Exercise; restSec: number; sets: DraftSet[] };

export type DraftDay = {
  /** Empty for a day that isn't in the database yet */
  id: string | null;
  name: string;
  exercises: DraftExercise[];
};

/**
 * A plan while you build or edit it. Nothing reaches the database until you save.
 * None of the functions here change the draft they get. They return a new one, so React sees the
 * difference and the builder can tell if anything changed.
 */
export type PlanDraft = {
  name: string;
  goal: Goal;
  /** 0 = Monday to 6 = Sunday */
  restDays: number[];
  /**
   * Can hold more days than the plan uses. If you lower the number of days and raise it again,
   * your exercises are still there. Use `usedDays` to read them.
   */
  days: DraftDay[];
};

const DEFAULT_WORKOUT_DAYS = 3;
const DEFAULT_SETS = 3;
const DEFAULT_REPS = 10;
const DEFAULT_REST_SEC = 90;
export const MAX_SETS = 20;

const emptyDay = (): DraftDay => ({ id: null, name: '', exercises: [] });

export function newDraft({
  goal = 'general',
  restDays = suggestRestDays(DEFAULT_WORKOUT_DAYS),
}: Partial<Pick<PlanDraft, 'goal' | 'restDays'>> = {}): PlanDraft {
  return {
    name: '',
    goal,
    restDays,
    days: Array.from({ length: countWorkoutDays({ restDays }) }, emptyDay),
  };
}

type SavedPlan = {
  name: string;
  goal: Goal;
  restDays: number[];
  days: { id: string; name: string; exercises: DraftExercise[] }[];
};

/** To change a plan that exists. */
export function toDraft({ name, goal, restDays, days }: SavedPlan): PlanDraft {
  return {
    name,
    goal,
    restDays,
    days: days.map((day, index) => ({
      id: day.id,
      // "Day 2" was never typed. Leaving it empty shows it as a hint in the name field.
      name: day.name === defaultDayName(index) ? '' : day.name,
      exercises: day.exercises.map(({ exercise, restSec, sets }) => ({
        exercise,
        restSec,
        sets: sets.map(({ reps, weight }) => ({ reps, weight })),
      })),
    })),
  };
}

/** The same plan again, as a new one. */
export function toCopy(plan: SavedPlan, name: string): PlanDraft {
  const draft = toDraft(plan);
  return { ...draft, name, days: draft.days.map((day) => ({ ...day, id: null })) };
}

// ───────────────────────── Days ─────────────────────────

export function countWorkoutDays({ restDays }: Pick<PlanDraft, 'restDays'>): number {
  return toWorkoutDays(restDays).length;
}

export function usedDays(draft: PlanDraft): DraftDay[] {
  return draft.days.slice(0, countWorkoutDays(draft));
}

const defaultDayName = (index: number) => `Day ${index + 1}`;

/** The name you typed, or "Day 2". */
export function dayName(day: Pick<DraftDay, 'name'>, index: number): string {
  return day.name.trim() || defaultDayName(index);
}

function withRestDays(draft: PlanDraft, restDays: number[]): PlanDraft {
  const missing = toWorkoutDays(restDays).length - draft.days.length;
  return {
    ...draft,
    restDays,
    days: [...draft.days, ...Array.from({ length: Math.max(missing, 0) }, emptyDay)],
  };
}

/** Also picks new rest days, spread over the week. */
export function setWorkoutDays(draft: PlanDraft, count: number): PlanDraft {
  return count === countWorkoutDays(draft) ? draft : withRestDays(draft, suggestRestDays(count));
}

/** Why this weekday can't switch between workout and rest, or null if it can. */
export function whyNotToggle({ restDays }: Pick<PlanDraft, 'restDays'>, weekday: number) {
  const workoutDays = countWorkoutDays({ restDays });

  if (restDays.includes(weekday)) {
    return workoutDays >= MAX_WORKOUT_DAYS ? 'You need at least one rest day.' : null;
  }
  return workoutDays <= MIN_WORKOUT_DAYS ? 'A plan needs at least 2 workout days.' : null;
}

/** Turns a rest day into a workout day, or the other way round. */
export function toggleWeekday(restDays: number[], weekday: number): number[] {
  if (whyNotToggle({ restDays }, weekday) !== null) return restDays;
  return WEEKDAYS.map((_, day) => day).filter(
    (day) => restDays.includes(day) !== (day === weekday),
  );
}

export function toggleRestDay(draft: PlanDraft, weekday: number): PlanDraft {
  const restDays = toggleWeekday(draft.restDays, weekday);
  return restDays === draft.restDays ? draft : withRestDays(draft, restDays);
}

export function changeDay(
  draft: PlanDraft,
  index: number,
  change: (day: DraftDay) => DraftDay,
): PlanDraft {
  return { ...draft, days: draft.days.map((day, i) => (i === index ? change(day) : day)) };
}

/** Name and exercises replace what the other day had. */
export function copyDay(draft: PlanDraft, from: number, to: number): PlanDraft {
  const source = draft.days[from];
  if (!source) return draft;
  return changeDay(draft, to, (day) => ({ ...source, id: day.id }));
}

// ───────────────────────── Exercises of one day ─────────────────────────

export function hasExercise(day: DraftDay, exerciseId: string): boolean {
  return day.exercises.some(({ exercise }) => exercise.id === exerciseId);
}

export function removeExercise(day: DraftDay, exerciseId: string): DraftDay {
  return { ...day, exercises: day.exercises.filter(({ exercise }) => exercise.id !== exerciseId) };
}

/** Adds the exercise at the end with 3 × 10, or removes it. An exercise is in a day only once. */
export function toggleExercise(day: DraftDay, exercise: Exercise): DraftDay {
  if (hasExercise(day, exercise.id)) return removeExercise(day, exercise.id);

  const added: DraftExercise = {
    exercise,
    restSec: DEFAULT_REST_SEC,
    sets: Array.from({ length: DEFAULT_SETS }, () => ({ reps: DEFAULT_REPS, weight: null })),
  };
  return { ...day, exercises: [...day.exercises, added] };
}

/** One place up (-1) or down (1). */
export function moveExercise(day: DraftDay, exerciseId: string, step: -1 | 1): DraftDay {
  const from = day.exercises.findIndex(({ exercise }) => exercise.id === exerciseId);
  const moved = day.exercises[from];
  const neighbour = day.exercises[from + step];
  if (!moved || !neighbour) return day;

  const exercises = [...day.exercises];
  exercises[from] = neighbour;
  exercises[from + step] = moved;
  return { ...day, exercises };
}

export function changeExercise(
  day: DraftDay,
  exerciseId: string,
  change: (exercise: DraftExercise) => DraftExercise,
): DraftDay {
  return {
    ...day,
    exercises: day.exercises.map((item) => (item.exercise.id === exerciseId ? change(item) : item)),
  };
}

// ───────────────────────── Sets of one exercise ─────────────────────────

/** Repeats the last set, because most sets are the same. */
export function addSet(item: DraftExercise): DraftExercise {
  const last = item.sets.at(-1);
  if (!last || item.sets.length >= MAX_SETS) return item;
  return { ...item, sets: [...item.sets, { ...last }] };
}

/** The last set stays. To get rid of it, remove the exercise. */
export function removeSet(item: DraftExercise, index: number): DraftExercise {
  if (item.sets.length <= 1) return item;
  return { ...item, sets: item.sets.filter((_, i) => i !== index) };
}

export function changeSet(
  item: DraftExercise,
  index: number,
  change: Partial<DraftSet>,
): DraftExercise {
  return {
    ...item,
    sets: item.sets.map((set, i) => (i === index ? { ...set, ...change } : set)),
  };
}
