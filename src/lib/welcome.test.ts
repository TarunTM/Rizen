import { STARTER_PLANS } from '@/db/library/starterPlans';
import type { Exercise, Goal } from '@/db/schema';
import { countWorkoutDays } from '@/lib/planDraft';
import { suggestRestDays } from '@/lib/week';
import { firstDays, suggestDays, suggestPlan, tailorPlan } from '@/lib/welcome';

/** The starter plans as the database gives them */
const PLANS = STARTER_PLANS.map(({ id, name, goal, restDays, days }) => ({
  id,
  name,
  goal,
  restDays,
  daysPerWeek: days.length,
  days: days.map((day, index) => ({
    id: `${id}-day-${index + 1}`,
    name: day.name,
    exercises: day.exercises.map((item) => ({
      exercise: { id: item.id } as Exercise,
      restSec: item.rest,
      sets: Array.from({ length: item.sets }, () => ({ reps: item.reps, weight: null })),
    })),
  })),
}));
const planCalled = (name: string) => PLANS.find((plan) => plan.name === name)!;

const tailor = (name: string, goal: Goal | null, restDays: number[]) =>
  tailorPlan(planCalled(name), { goal, restDays });

/** "barbell-back-squat 3×5, 180 s" */
const inWords = ({ draft }: ReturnType<typeof tailorPlan>, dayIndex = 0) =>
  draft.days[dayIndex]!.exercises.map(
    ({ exercise, sets, restSec }) => `${exercise.id} ${sets.length}×${sets[0]!.reps}, ${restSec} s`,
  );

describe('suggestPlan', () => {
  test('has one for every number of days', () => {
    const names = [2, 3, 4, 5, 6].map((days) => suggestPlan(PLANS, days, 'regular')?.name);
    expect(names).toEqual([
      'Full Body',
      'Full Body',
      'Upper / Lower',
      'Push Pull Legs',
      'Push Pull Legs',
    ]);
  });

  test('keeps the one without a barbell for beginners', () => {
    expect(suggestPlan(PLANS, 2, 'beginner')?.name).toBe('Beginner Full Body');
    expect(suggestPlan(PLANS, 3, 'beginner')?.name).toBe('Full Body');
    expect(suggestPlan(PLANS, 2, null)?.name).toBe('Full Body');
  });

  test('leaves the list as it was', () => {
    const before = PLANS.map(({ id }) => id);
    suggestPlan(PLANS, 3, 'regular');
    expect(PLANS.map(({ id }) => id)).toEqual(before);
  });
});

test('suggests more days to who trains more', () => {
  expect(suggestDays('beginner')).toBe(2);
  expect(suggestDays('inconsistent')).toBe(3);
  expect(suggestDays('regular')).toBe(4);
  expect(suggestDays(null)).toBe(3);
});

describe('tailorPlan', () => {
  test('you follow the starter plan itself if nothing changes', () => {
    const { draft, isOwn } = tailor('Full Body', 'general', suggestRestDays(3));
    expect(isOwn).toBe(false);
    expect(draft.name).toBe('Full Body');
    expect(tailor('Upper / Lower', 'strength', suggestRestDays(4)).isOwn).toBe(false);
    expect(tailor('Push Pull Legs', 'hypertrophy', suggestRestDays(6)).isOwn).toBe(false);
    expect(tailor('Push Pull Legs', null, suggestRestDays(6)).isOwn).toBe(false);
  });

  test('other rest days make it your own', () => {
    const { draft, isOwn } = tailor('Full Body', 'general', [0, 2, 4, 6]);
    expect(isOwn).toBe(true);
    expect(draft).toMatchObject({ name: 'My Full Body', goal: 'general', restDays: [0, 2, 4, 6] });
    expect(draft.days.map(({ id, name }) => [id, name])).toEqual([
      [null, 'Full Body A'],
      [null, 'Full Body B'],
      [null, 'Full Body C'],
    ]);
  });

  test('fewer days than the plan has: the last ones go', () => {
    const five = tailor('Push Pull Legs', 'hypertrophy', suggestRestDays(5));
    expect(five.isOwn).toBe(true);
    expect(five.draft.days.map(({ name }) => name)).toEqual([
      'Push Day',
      'Pull Day',
      'Leg Day',
      'Push Day',
      'Pull Day',
    ]);
    expect(tailor('Full Body', 'general', suggestRestDays(2)).draft.days).toHaveLength(2);
  });

  test('more days than the plan has: it keeps its own week', () => {
    const { draft, isOwn } = tailor('Full Body', 'general', suggestRestDays(5));
    expect(isOwn).toBe(false);
    expect(draft.restDays).toEqual(suggestRestDays(3));
  });

  test('strength: sets of 5 and a long rest, only on the big lifts', () => {
    const own = tailor('Full Body', 'strength', suggestRestDays(3));
    expect(own.draft.goal).toBe('strength');
    expect(inWords(own)).toEqual([
      'barbell-back-squat 3×5, 180 s',
      'barbell-bench-press 3×5, 180 s',
      'barbell-row 3×5, 180 s',
      'dumbbell-lateral-raise 3×12, 60 s',
      'plank 3×45, 60 s',
    ]);
  });

  test('hypertrophy: at least 8 reps, and no more than two minutes of rest', () => {
    expect(inWords(tailor('Upper / Lower', 'hypertrophy', suggestRestDays(4)))).toEqual([
      'barbell-bench-press 4×8, 120 s',
      'barbell-row 4×8, 120 s',
      'overhead-press 3×8, 120 s',
      'lat-pulldown 3×8, 90 s',
      'barbell-curl 3×10, 60 s',
    ]);
  });

  test('endurance: sets of 15 and short rests, a plank stays as long as it was', () => {
    expect(inWords(tailor('Beginner Full Body', 'endurance', suggestRestDays(2)))).toEqual([
      'goblet-squat 3×15, 60 s',
      'dumbbell-bench-press 3×15, 60 s',
      'lat-pulldown 3×15, 60 s',
      'dumbbell-romanian-deadlift 3×15, 60 s',
      'plank 3×30, 60 s',
    ]);
  });

  test.each(PLANS)('$name: every goal and every week gives a day for each workout', (plan) => {
    for (const goal of ['strength', 'hypertrophy', 'endurance', 'general', null] as const) {
      for (const count of [2, 3, 4, 5, 6]) {
        const { draft } = tailorPlan(plan, { goal, restDays: suggestRestDays(count) });
        expect(draft.days).toHaveLength(countWorkoutDays(draft));
        expect(draft.days).toHaveLength(Math.min(count, plan.days.length));
        expect(draft.days.every(({ exercises }) => exercises.length > 0)).toBe(true);
      }
    }
  });
});

test('firstDays: from today on, one for each workout of the plan', () => {
  // Trains on Monday, Wednesday and Friday
  const { draft } = tailor('Full Body', 'general', suggestRestDays(3));
  // A Wednesday
  expect(firstDays(draft, '2026-12-30')).toEqual(['2026-12-30', '2027-01-01', '2027-01-04']);
  // A Thursday: the first one is tomorrow.
  expect(firstDays(draft, '2026-12-31')).toEqual(['2027-01-01', '2027-01-04', '2027-01-06']);
});
