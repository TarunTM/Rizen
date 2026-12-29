import type { Experience, Goal } from '@/db/schema';
import { addDays, weekdayOf, type Day } from '@/lib/date';
import { countWorkoutDays, toCopy, usedDays, type DraftDay, type PlanDraft } from '@/lib/planDraft';

/** The first questions, in this order. The last page is the way into the app. */
export const WELCOME_STEPS = ['goal', 'experience', 'days', 'plan', 'reminder', 'ready'] as const;
export type WelcomeStep = (typeof WELCOME_STEPS)[number];

/** Rather one day too few than one too many: a week you finish makes you come back. */
const SUGGESTED_DAYS: Record<Experience, number> = { beginner: 2, inconsistent: 3, regular: 4 };

export const suggestDays = (experience: Experience | null): number =>
  SUGGESTED_DAYS[experience ?? 'inconsistent'];

/** For your first weeks: dumbbells and machines, no barbell yet */
const BEGINNER_PLAN = 'starter-beginner-full-body';

/** The smallest starter plan that fills your week. With 5 days that is the one of 6. */
export function suggestPlan<Plan extends { id: string; daysPerWeek: number }>(
  plans: Plan[],
  days: number,
  experience: Experience | null,
): Plan | undefined {
  const forYou = plans
    .filter(({ id }) => id !== BEGINNER_PLAN || experience === 'beginner')
    .sort((a, b) => a.daysPerWeek - b.daysPerWeek);
  return forYou.find(({ daysPerWeek }) => daysPerWeek >= days) ?? forYou.at(-1);
}

// ───────────────────────── Your version of a plan ─────────────────────────

type Recipe = {
  reps: (reps: number, restSec: number) => number;
  rest: (restSec: number) => number;
};

/** In the starter plans only the big lifts, such as a squat, get two minutes of rest. */
const isBigLift = (restSec: number) => restSec >= 120;

/**
 * What your goal changes in a plan. "General" keeps it as it is. The "reps" of a plank are its
 * seconds, so a recipe only ever raises them.
 */
const RECIPES: Partial<Record<Goal, Recipe>> = {
  strength: {
    reps: (reps, restSec) => (isBigLift(restSec) ? 5 : reps),
    rest: (restSec) => (isBigLift(restSec) ? 180 : restSec),
  },
  hypertrophy: {
    reps: (reps) => Math.max(reps, 8),
    rest: (restSec) => Math.min(restSec, 120),
  },
  endurance: {
    reps: (reps) => Math.max(reps, 15),
    rest: (restSec) => Math.min(restSec, 60),
  },
};

function cook(day: DraftDay, { reps, rest }: Recipe): DraftDay {
  return {
    ...day,
    exercises: day.exercises.map((item) => ({
      ...item,
      restSec: rest(item.restSec),
      sets: item.sets.map((set) => ({ ...set, reps: reps(set.reps, item.restSec) })),
    })),
  };
}

type StarterPlan = Parameters<typeof toCopy>[0];

/**
 * A starter plan on your days, with the reps and rest of your goal. A plan with more days than you
 * have loses its last ones. One with fewer days keeps its own week.
 *
 * `isOwn`: something changed, so it becomes a plan of your own. Otherwise you follow the starter
 * plan itself.
 */
export function tailorPlan(
  plan: StarterPlan,
  wishes: { goal: Goal | null; restDays: number[] },
): { draft: PlanDraft; isOwn: boolean } {
  const same = toCopy(plan, plan.name);
  const fits = countWorkoutDays(wishes) <= plan.days.length;
  const restDays = fits ? wishes.restDays : plan.restDays;
  const week = usedDays({ ...same, restDays });
  // A plan that was made for your goal has the right reps already.
  const recipe = wishes.goal && wishes.goal !== plan.goal ? RECIPES[wishes.goal] : undefined;
  const days = recipe ? week.map((day) => cook(day, recipe)) : week;

  const isOwn =
    JSON.stringify([restDays, days]) !== JSON.stringify([plan.restDays, same.days]);
  if (!isOwn) return { draft: same, isOwn };
  return {
    draft: { name: `My ${plan.name}`, goal: wishes.goal ?? plan.goal, restDays, days },
    isOwn,
  };
}

/** The days of your first workouts, from today on: one for each day of the plan. */
export function firstDays(draft: PlanDraft, today: Day): Day[] {
  return Array.from({ length: 7 }, (_, i) => addDays(today, i)).filter(
    (day) => !draft.restDays.includes(weekdayOf(day)),
  );
}
