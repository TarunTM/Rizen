import type { Exercise } from '@/db/schema';
import {
  addSet,
  changeDay,
  changeExercise,
  changeSet,
  copyDay,
  countWorkoutDays,
  dayName,
  hasExercise,
  MAX_SETS,
  moveExercise,
  newDraft,
  removeSet,
  setWorkoutDays,
  toCopy,
  toDraft,
  toggleExercise,
  toggleRestDay,
  usedDays,
  whyNotToggle,
  type DraftDay,
  type DraftExercise,
  type PlanDraft,
} from '@/lib/planDraft';

const exercise = (id: string): Exercise => ({
  id,
  name: id,
  muscle: 'chest',
  equipment: 'barbell',
  image: null,
  cues: [],
  position: 0,
});

const bench = exercise('bench');
const row = exercise('row');
const squat = exercise('squat');

const dayWith = (...exercises: Exercise[]): DraftDay =>
  exercises.reduce<DraftDay>(toggleExercise, { id: null, name: '', exercises: [] });
const ids = (day: DraftDay | undefined) => day?.exercises.map((item) => item.exercise.id);

const put = (draft: PlanDraft, index: number, ...exercises: Exercise[]) =>
  changeDay(draft, index, () => dayWith(...exercises));

const benchItem = (sets: DraftExercise['sets']): DraftExercise => ({
  exercise: bench,
  restSec: 90,
  sets,
});

describe('number of days', () => {
  test('a new plan has 3 days, Monday, Wednesday and Friday', () => {
    const draft = newDraft();
    expect(countWorkoutDays(draft)).toBe(3);
    expect(usedDays(draft)).toHaveLength(3);
    expect(draft.restDays).toEqual([1, 3, 5, 6]);
  });

  test('or the days and the goal you chose in the first questions', () => {
    const draft = newDraft({ goal: 'strength', restDays: [0] });
    expect(draft.goal).toBe('strength');
    expect(usedDays(draft)).toHaveLength(6);
  });

  test('every number from 2 to 6 gets as many days', () => {
    for (const count of [2, 3, 4, 5, 6]) {
      const draft = setWorkoutDays(newDraft(), count);
      expect(countWorkoutDays(draft)).toBe(count);
      expect(usedDays(draft)).toHaveLength(count);
    }
  });

  test('fewer days hide the rest, and more days bring them back', () => {
    const full = put(newDraft(), 2, squat);
    const fewer = setWorkoutDays(full, 2);
    expect(usedDays(fewer)).toHaveLength(2);
    expect(ids(usedDays(setWorkoutDays(fewer, 4))[2])).toEqual(['squat']);
  });

  test('choosing the same number again keeps your own rest days', () => {
    const own = toggleRestDay(toggleRestDay(newDraft(), 5), 0);
    expect(countWorkoutDays(own)).toBe(3);
    expect(setWorkoutDays(own, 3).restDays).toEqual(own.restDays);
  });
});

describe('rest days', () => {
  test('a rest day more is a workout day less', () => {
    const draft = setWorkoutDays(newDraft(), 5);
    expect(draft.restDays).toEqual([2, 6]);
    const more = toggleRestDay(draft, 0);
    expect(more.restDays).toEqual([0, 2, 6]);
    expect(countWorkoutDays(more)).toBe(4);
    expect(toggleRestDay(more, 0)).toEqual(draft);
  });

  test('turning a rest day into a workout day adds an empty day', () => {
    expect(usedDays(toggleRestDay(newDraft(), 6))).toHaveLength(4);
  });

  test('stays between 2 and 6 workout days', () => {
    const two = setWorkoutDays(newDraft(), 2);
    expect(whyNotToggle(two, 0)).toMatch(/2 workout days/);
    expect(toggleRestDay(two, 0)).toBe(two);

    const six = setWorkoutDays(newDraft(), 6);
    expect(whyNotToggle(six, 6)).toMatch(/one rest day/);
    expect(toggleRestDay(six, 6)).toBe(six);
    expect(whyNotToggle(six, 0)).toBeNull();
  });
});

describe('days', () => {
  test('a day without a name is called by its number', () => {
    expect(dayName({ name: '  ' }, 1)).toBe('Day 2');
    expect(dayName({ name: ' Push Day ' }, 1)).toBe('Push Day');
  });

  test('copying replaces name and exercises, but the day keeps its id', () => {
    const draft: PlanDraft = {
      ...newDraft(),
      days: [
        { ...dayWith(bench, row), id: 'a', name: 'Upper' },
        { ...dayWith(squat), id: 'b', name: 'Lower' },
        { ...dayWith(), id: null, name: '' },
      ],
    };
    const copied = copyDay(draft, 0, 1);
    expect(copied.days[1]).toEqual({ ...draft.days[0], id: 'b' });
    expect(copyDay(draft, 0, 2).days[2]).toEqual({ ...draft.days[0], id: null });

    // Changing the copy leaves the first day alone.
    const changed = changeDay(copied, 1, (day) => toggleExercise(day, bench));
    expect(ids(changed.days[0])).toEqual(['bench', 'row']);
    expect(ids(changed.days[1])).toEqual(['row']);
  });
});

describe('exercises', () => {
  test('adding starts with 3 sets of 10, adding again removes it', () => {
    const day = dayWith(bench);
    expect(day.exercises[0]).toMatchObject({ restSec: 90, sets: Array(3).fill({ reps: 10, weight: null }) });
    expect(hasExercise(day, 'bench')).toBe(true);
    expect(toggleExercise(day, bench).exercises).toEqual([]);
  });

  test('move up and down, and stop at the ends', () => {
    const day = dayWith(bench, row, squat);
    expect(ids(moveExercise(day, 'row', -1))).toEqual(['row', 'bench', 'squat']);
    expect(ids(moveExercise(day, 'row', 1))).toEqual(['bench', 'squat', 'row']);
    expect(moveExercise(day, 'bench', -1)).toBe(day);
    expect(moveExercise(day, 'squat', 1)).toBe(day);
    expect(moveExercise(day, 'plank', 1)).toBe(day);
  });

  test('changing one leaves the others alone', () => {
    const day = changeExercise(dayWith(bench, row), 'row', (item) => ({ ...item, restSec: 60 }));
    expect(day.exercises.map((item) => item.restSec)).toEqual([90, 60]);
  });
});

describe('sets', () => {
  const three = benchItem([
    { reps: 10, weight: 60 },
    { reps: 8, weight: 65 },
    { reps: 6, weight: 70 },
  ]);

  test('a new set repeats the last one', () => {
    expect(addSet(three).sets.at(-1)).toEqual({ reps: 6, weight: 70 });
    expect(addSet(three).sets).toHaveLength(4);
  });

  test('there is a limit', () => {
    const full = benchItem(Array.from({ length: MAX_SETS }, () => ({ reps: 1, weight: null })));
    expect(addSet(full)).toBe(full);
  });

  test('removing takes out the right one, but never the last', () => {
    expect(removeSet(three, 1).sets.map((set) => set.reps)).toEqual([10, 6]);
    const one = benchItem([{ reps: 10, weight: null }]);
    expect(removeSet(one, 0)).toBe(one);
  });

  test('changing a set leaves the others alone', () => {
    expect(changeSet(three, 1, { weight: null }).sets).toEqual([
      { reps: 10, weight: 60 },
      { reps: 8, weight: null },
      { reps: 6, weight: 70 },
    ]);
  });
});

describe('plans from the database', () => {
  const saved = {
    id: 'plan',
    name: 'My Plan',
    goal: 'strength' as const,
    restDays: [2, 5, 6],
    isCurrent: true,
    days: [
      { id: 'd1', name: 'Upper', exercises: [benchItem([{ reps: 5, weight: 80 }])] },
      { id: 'd2', name: 'Day 2', exercises: [] },
    ],
  };

  test('become a draft that keeps the ids of the days', () => {
    const draft = toDraft(saved);
    expect(draft).toEqual({
      name: 'My Plan',
      goal: 'strength',
      restDays: [2, 5, 6],
      days: [
        { id: 'd1', name: 'Upper', exercises: [benchItem([{ reps: 5, weight: 80 }])] },
        { id: 'd2', name: '', exercises: [] },
      ],
    });
  });

  test('a copy has a new name and no ids', () => {
    const copy = toCopy(saved, 'My Plan copy');
    expect(copy.name).toBe('My Plan copy');
    expect(copy.days.map((day) => day.id)).toEqual([null, null]);
    expect(ids(copy.days[0])).toEqual(['bench']);
  });
});
