import type { Exercise } from '@/db/schema';
import {
  addExercises,
  addSet,
  canRemoveSet,
  changeRest,
  changeSet,
  currentExerciseId,
  emptyWorkoutName,
  endOf,
  estimateMinutes,
  extendRest,
  followWeight,
  isForgotten,
  isOver,
  moveExercise,
  nextSet,
  prefillSets,
  removeExercise,
  removeSet,
  startAgain,
  stopRest,
  swapExercise,
  tickSet,
  totalsOf,
  untickSet,
  type Session,
  type SessionExercise,
} from '@/lib/session';

const exercise = (id: string): Exercise => ({
  id,
  name: id,
  muscle: 'chest',
  equipment: 'barbell',
  image: null,
  cues: [],
  position: 0,
});

/** weights: one per set. Set ids are "bench-1", "bench-2" and so on. */
const item = (
  id: string,
  weights: (number | null)[],
  more: Partial<SessionExercise> = {},
): SessionExercise => ({
  exercise: exercise(id),
  restSec: 90,
  sets: weights.map((weight, i) => ({ id: `${id}-${i + 1}`, weight, reps: 10, doneAt: null })),
  lastTime: [],
  ...more,
});

const session = (...exercises: SessionExercise[]): Session => ({
  id: 'w',
  planDayId: null,
  name: 'Push Day',
  startedAt: 0,
  date: '2026-12-21',
  isComeback: false,
  exercises,
  rest: null,
});

const ids = (value: Session) => value.exercises.map(({ exercise: { id } }) => id);
const weights = (value: Session, index = 0) => value.exercises[index]!.sets.map((s) => s.weight);

const MINUTE = 60_000;

describe('prefillSets', () => {
  const plan = [
    { weight: 60, reps: 8 },
    { weight: 60, reps: 8 },
    { weight: 60, reps: 8 },
  ];

  it('repeats what you did last time', () => {
    const last = [
      { weight: 62.5, reps: 8 },
      { weight: 62.5, reps: 7 },
      { weight: null, reps: 12 },
    ];
    expect(prefillSets(plan, last)).toEqual(last);
  });

  it('uses the plan the first time', () => {
    expect(prefillSets(plan, [])).toEqual(plan);
  });

  it('fills up from the plan if you did fewer sets, and guesses a missing weight', () => {
    const last = [{ weight: 50, reps: 9 }];
    expect(prefillSets(plan, last)).toEqual([last[0], plan[1], plan[2]]);
    expect(prefillSets([plan[0]!, { weight: null, reps: 8 }], last)[1]).toEqual({
      weight: 50,
      reps: 8,
    });
  });
});

describe('estimateMinutes', () => {
  const day = (...sets: [count: number, restSec: number][]) =>
    sets.map(([count, restSec]) => ({ restSec, sets: Array.from({ length: count }) }));

  it('gives a round number that fits a normal workout', () => {
    expect(estimateMinutes(day([4, 120], [4, 120], [3, 90], [3, 90], [3, 60], [3, 60]))).toBe(55);
    expect(estimateMinutes(day([3, 90]))).toBe(10);
    expect(estimateMinutes(day([1, 30]))).toBe(5);
    expect(estimateMinutes([])).toBe(0);
  });
});

describe('emptyWorkoutName', () => {
  it('fits the time of day', () => {
    const at = (hour: number) => emptyWorkoutName(new Date(2026, 0, 1, hour));
    expect([6, 12, 18, 23, 2].map(at)).toEqual([
      'Morning Workout',
      'Afternoon Workout',
      'Evening Workout',
      'Night Workout',
      'Night Workout',
    ]);
  });
});

describe('ticking sets', () => {
  const start = session(item('bench', [60, 60]), item('press', [40], { restSec: 60 }));

  it('ticks the set and starts the rest time of that exercise', () => {
    const next = tickSet(start, 'bench-1', 1000);
    expect(next.exercises[0]!.sets[0]!.doneAt).toBe(1000);
    expect(next.rest).toEqual({ startedAt: 1000, endsAt: 91_000 });
    expect(tickSet(start, 'press-1', 1000).rest?.endsAt).toBe(61_000);
  });

  it('leaves the other exercises untouched, so they are not drawn again', () => {
    expect(tickSet(start, 'bench-1', 1000).exercises[1]).toBe(start.exercises[1]);
  });

  it('needs no rest after the very last set', () => {
    let done = tickSet(start, 'bench-1', 1);
    done = tickSet(done, 'press-1', 2);
    expect(done.rest).not.toBeNull();
    expect(tickSet(done, 'bench-2', 3).rest).toBeNull();
  });

  it('stops the timer if you untick the set that started it, not for an older one', () => {
    const two = tickSet(tickSet(start, 'bench-1', 1000), 'bench-2', 2000);
    expect(untickSet(two, 'bench-2').rest).toBeNull();
    expect(untickSet(two, 'bench-2').exercises[0]!.sets[1]!.doneAt).toBeNull();
    expect(untickSet(two, 'bench-1').rest).toEqual(two.rest);
  });

  it('ignores a set that does not exist', () => {
    expect(tickSet(start, 'nope', 1)).toBe(start);
  });

  it('adds up ticked sets and volume', () => {
    const done = tickSet(tickSet(start, 'bench-1', 1), 'press-1', 2);
    expect(totalsOf(done)).toEqual({ done: 2, total: 3, volume: 1000 });
    expect(totalsOf(session(item('push-up', [null])))).toEqual({ done: 0, total: 1, volume: 0 });
  });
});

describe('what comes next', () => {
  const start = session(item('a', [1, 1]), item('b', [1]), item('c', [1]));

  it('stays in the exercise, then goes on to the one after it', () => {
    expect(nextSet(start, 'a')).toMatchObject({ set: { id: 'a-1' }, number: 1 });
    expect(nextSet(tickSet(start, 'a-1', 1), 'a')).toMatchObject({ set: { id: 'a-2' }, number: 2 });
    expect(nextSet(tickSet(start, 'b-1', 1), 'b')?.set.id).toBe('c-1');
  });

  it('comes back to what you skipped', () => {
    const later = tickSet(tickSet(start, 'b-1', 1), 'c-1', 2);
    expect(nextSet(later, 'c')?.set.id).toBe('a-1');
  });

  it('is nothing once every set is ticked', () => {
    const all = ['a-1', 'a-2', 'b-1', 'c-1'].reduce((s, id, i) => tickSet(s, id, i + 1), start);
    expect(nextSet(all, 'c')).toBeNull();
    expect(currentExerciseId(all)).toBe('c');
  });

  it('finds the exercise you were at after the app was closed', () => {
    expect(currentExerciseId(start)).toBe('a');
    expect(currentExerciseId(tickSet(start, 'a-1', 1))).toBe('a');
    expect(currentExerciseId(tickSet(start, 'b-1', 1))).toBe('c');
    expect(currentExerciseId(session())).toBeNull();
  });
});

describe('followWeight', () => {
  const change = (value: Session, id: string, weight: number | null) => {
    const old = value.exercises[0]!.sets.find((set) => set.id === id)!.weight;
    return followWeight(changeSet(value, id, { weight }), id, old);
  };

  it('takes the next sets with the same weight along', () => {
    expect(weights(change(session(item('a', [60, 60, 60])), 'a-1', 62.5))).toEqual([
      62.5, 62.5, 62.5,
    ]);
    expect(weights(change(session(item('a', [null, null])), 'a-1', 40))).toEqual([40, 40]);
  });

  it('leaves earlier sets and sets with their own weight alone', () => {
    expect(weights(change(session(item('a', [60, 60, 70, 60])), 'a-2', 65))).toEqual([
      60, 65, 70, 60,
    ]);
  });

  it('never changes a ticked set', () => {
    const ticked = tickSet(session(item('a', [60, 60, 60])), 'a-2', 1);
    expect(weights(change(ticked, 'a-1', 65))).toEqual([65, 60, 60]);
  });

  it('does nothing if the weight is the same', () => {
    const start = session(item('a', [60, 60]));
    expect(followWeight(start, 'a-1', 60)).toBe(start);
  });
});

describe('adding and removing sets', () => {
  it('repeats the last set, or what you did last time', () => {
    const start = session(item('a', [60]));
    expect(addSet(start, 'a', 'new').exercises[0]!.sets[1]).toEqual({
      id: 'new',
      weight: 60,
      reps: 10,
      doneAt: null,
    });
    const lastTime = [
      { weight: 60, reps: 10 },
      { weight: 50, reps: 14 },
    ];
    expect(
      addSet(session(item('a', [60], { lastTime })), 'a', 'new').exercises[0]!.sets[1],
    ).toMatchObject({ weight: 50, reps: 14 });
  });

  it('stops at the most sets', () => {
    const full = session(item('a', Array.from({ length: 20 }, () => 60)));
    expect(addSet(full, 'a', 'new').exercises[0]!.sets).toHaveLength(20);
  });

  it('removes the last open set, never a ticked one or the only one', () => {
    const start = tickSet(session(item('a', [60, 70, 80])), 'a-3', 1);
    expect(weights(removeSet(start, 'a'))).toEqual([60, 80]);
    expect(canRemoveSet(item('a', [60]))).toBe(false);

    const all = tickSet(tickSet(session(item('a', [60, 70])), 'a-1', 1), 'a-2', 2);
    expect(canRemoveSet(all.exercises[0]!)).toBe(false);
    expect(removeSet(all, 'a').exercises[0]!.sets).toHaveLength(2);
  });
});

describe('changing exercises', () => {
  const start = session(item('a', [1]), item('b', [2, 2]), item('c', [3]));

  it('adds at the end, but not twice', () => {
    expect(ids(addExercises(start, [item('d', [4]), item('a', [9])]))).toEqual([
      'a',
      'b',
      'c',
      'd',
    ]);
    expect(addExercises(start, [item('a', [9])])).toBe(start);
  });

  it('moves one place and stops at the ends', () => {
    expect(ids(moveExercise(start, 'b', -1))).toEqual(['b', 'a', 'c']);
    expect(ids(moveExercise(start, 'b', 1))).toEqual(['a', 'c', 'b']);
    expect(moveExercise(start, 'a', -1)).toBe(start);
  });

  it('removes and changes the rest time', () => {
    expect(ids(removeExercise(start, 'b'))).toEqual(['a', 'c']);
    expect(changeRest(start, 'b', 180).exercises[1]!.restSec).toBe(180);
  });

  it('swaps in place if nothing was ticked', () => {
    expect(ids(swapExercise(start, 'b', item('x', [5])))).toEqual(['a', 'x', 'c']);
  });

  it('keeps ticked sets with the old exercise when you swap halfway', () => {
    const halfway = swapExercise(tickSet(start, 'b-1', 1), 'b', item('x', [5]));
    expect(ids(halfway)).toEqual(['a', 'b', 'x', 'c']);
    expect(halfway.exercises[1]!.sets.map((set) => set.id)).toEqual(['b-1']);
  });

  it('does not swap to an exercise that is already there', () => {
    expect(swapExercise(start, 'b', item('c', [5]))).toBe(start);
  });
});

describe('rest timer', () => {
  const resting = tickSet(session(item('a', [1, 1])), 'a-1', 1000);

  it('adds time and stops', () => {
    expect(extendRest(resting, 30).rest).toEqual({ startedAt: 1000, endsAt: 121_000 });
    expect(stopRest(resting).rest).toBeNull();
  });

  it('does nothing if no timer runs', () => {
    const idle = stopRest(resting);
    expect(extendRest(idle, 30)).toBe(idle);
    expect(stopRest(idle)).toBe(idle);
  });
});

describe('a workout you forgot to finish', () => {
  const start = tickSet(session(item('a', [1, 1])), 'a-1', 40 * MINUTE);

  it('ends now if you were just training', () => {
    expect(endOf(start, 50 * MINUTE)).toBe(50 * MINUTE);
    expect(isForgotten(start, 50 * MINUTE)).toBe(false);
  });

  it('ends at your last set if that was long ago', () => {
    expect(isForgotten(start, 24 * 60 * MINUTE)).toBe(true);
    expect(endOf(start, 24 * 60 * MINUTE)).toBe(40 * MINUTE);
  });

  it('is not asked about again right after you said you are still training', () => {
    const keptAt = 120 * MINUTE;
    expect(isForgotten(start, 121 * MINUTE)).toBe(true);
    expect(isForgotten(start, 121 * MINUTE, keptAt)).toBe(false);
    expect(isForgotten(start, 181 * MINUTE, keptAt)).toBe(true);
  });

  it('is over after more than 3 hours without a set', () => {
    expect(isOver(start, (40 + 180) * MINUTE)).toBe(false);
    expect(isOver(start, (40 + 181) * MINUTE)).toBe(true);
  });
});

describe('a workout you opened yesterday, but only start now', () => {
  const now = new Date(2026, 11, 22, 7, 30);
  const opened = {
    ...session(item('a', [60])),
    startedAt: new Date(2026, 11, 21, 18, 0).getTime(),
  };

  it('counts for today, from this moment on', () => {
    expect(startAgain(opened, now, true)).toEqual({
      ...opened,
      startedAt: now.getTime(),
      date: '2026-12-22',
      isComeback: true,
    });
  });

  it('gets a new name only if that came from the time of day', () => {
    const empty = { ...opened, name: 'Evening Workout' };
    expect(startAgain(empty, now, false).name).toBe('Morning Workout');
    expect(startAgain({ ...empty, planDayId: 'day-1' }, now, false).name).toBe('Evening Workout');
    expect(startAgain(opened, now, false).name).toBe('Push Day');
  });
});
