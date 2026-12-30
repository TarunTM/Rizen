import { earnXp, isLongEnough, sumXp, workoutXp, xpToEarn, type WeekSoFar } from '@/lib/xp';

const MINUTE = 60_000;

/** A normal planned workout. Each test changes only what it is about. */
const workout = { durationMs: 45 * MINUTE, sets: 15, planned: true, comeback: false, records: 0 };

/** The first workout of a week with a goal of 3 */
const week: WeekSoFar = {
  goal: 3,
  target: 3,
  days: 0,
  dayCounted: false,
  records: 0,
  goalPaid: false,
  comebackPaid: false,
};

/** All XP of a week, with this many workouts on different days */
function weekXp(goal: number, workouts: number, planned = true) {
  let total = 0;
  let goalPaid = false;
  for (let days = 0; days < workouts; days++) {
    const parts = earnXp({ ...workout, planned }, { ...week, goal, target: goal, days, goalPaid });
    goalPaid ||= parts.some((part) => part.for === 'weekly goal');
    total += sumXp(parts);
  }
  return total;
}

const GOALS = [2, 3, 4, 5, 6];

describe('a planned workout', () => {
  test.each([
    [2, 150],
    [3, 100],
    [4, 75],
    [5, 60],
    [6, 50],
  ])('with a goal of %p gives %p', (goal, xp) => {
    expect(earnXp(workout, { ...week, goal, target: goal })).toEqual([{ for: 'planned', xp }]);
  });

  test('without your plan it gives 60 %', () => {
    expect(GOALS.map((goal) => workoutXp(goal, false))).toEqual([90, 60, 45, 36, 30]);
    expect(earnXp({ ...workout, planned: false }, week)).toEqual([{ for: 'unplanned', xp: 60 }]);
  });
});

describe('fair between plans', () => {
  test('a full week is 450 for every goal', () => {
    expect(GOALS.map((goal) => weekXp(goal, goal))).toEqual([450, 450, 450, 450, 450]);
  });

  test('more workouts than the goal give nothing extra', () => {
    expect(GOALS.map((goal) => weekXp(goal, 7))).toEqual([450, 450, 450, 450, 450]);
  });

  test('nobody who missed a workout has more than somebody with a full week', () => {
    for (const goal of GOALS) expect(weekXp(goal, goal - 1)).toBeLessThan(450);
  });

  test('a goal reached without a plan also pays', () => {
    expect(weekXp(3, 3, false)).toBe(330);
  });
});

describe('extras', () => {
  const recordXp = (records: number, before = 0) =>
    earnXp({ ...workout, records }, { ...week, records: before }).find(
      (part) => part.for === 'records',
    )?.xp;

  test('each record gives 25, up to 3 a week', () => {
    expect([0, 1, 2, 3, 4, 12].map((records) => recordXp(records))).toEqual([
      undefined, 25, 50, 75, 75, 75,
    ]);
    expect([0, 1, 2, 3].map((before) => recordXp(5, before))).toEqual([75, 50, 25, undefined]);
  });

  test('a workout on top of the goal can still earn a record', () => {
    const full = { ...week, days: 3, goalPaid: true };
    expect(earnXp({ ...workout, records: 1 }, full)).toEqual([{ for: 'records', xp: 25 }]);
  });

  test('a comeback gives 75 more, once a month', () => {
    const back = { ...workout, comeback: true };
    expect(sumXp(earnXp(back, week))).toBe(175);
    expect(sumXp(earnXp({ ...back, planned: false }, week))).toBe(135);
    expect(sumXp(earnXp(back, { ...week, comebackPaid: true }))).toBe(100);
  });

  test('the weekly goal pays once', () => {
    expect(sumXp(earnXp(workout, { ...week, days: 2 }))).toBe(250);
    expect(earnXp(workout, { ...week, days: 3, goalPaid: true })).toEqual([]);
  });

  test('a shorter first week reaches the goal sooner, for the normal XP of a workout', () => {
    expect(earnXp(workout, { ...week, target: 1 })).toEqual([
      { for: 'planned', xp: 100 },
      { for: 'weekly goal', xp: 150 },
    ]);
  });

  test('everything at once, in the order the summary shows it', () => {
    const parts = earnXp({ ...workout, comeback: true, records: 2 }, { ...week, days: 2 });
    expect(parts.map((part) => part.for)).toEqual(['planned', 'comeback', 'records', 'weekly goal']);
    expect(sumXp(parts)).toBe(375);
  });
});

describe('anti-cheat', () => {
  const everything = { ...workout, comeback: true, records: 3 };
  const last = { ...week, days: 2 };

  test('less than 10 minutes earns nothing, not even a bonus', () => {
    expect(earnXp({ ...everything, durationMs: 10 * MINUTE - 1 }, last)).toEqual([]);
    expect(earnXp({ ...everything, durationMs: 10 * MINUTE }, last)).toHaveLength(4);
  });

  test('fewer than 3 ticked sets earn nothing, not even a bonus', () => {
    expect(earnXp({ ...everything, sets: 2 }, last)).toEqual([]);
    expect(earnXp({ ...everything, sets: 3 }, last)).toHaveLength(4);
  });

  test('a second workout on the same day earns nothing', () => {
    expect(earnXp(everything, { ...last, dayCounted: true })).toEqual([]);
  });

  test('more sets or more time never give more', () => {
    expect(earnXp({ ...workout, sets: 60, durationMs: 180 * MINUTE }, week)).toEqual(
      earnXp(workout, week),
    );
  });

  test('isLongEnough needs both', () => {
    expect(isLongEnough({ durationMs: 10 * MINUTE, sets: 3 })).toBe(true);
    expect(isLongEnough({ durationMs: 60 * MINUTE, sets: 2 })).toBe(false);
    expect(isLongEnough({ durationMs: 9 * MINUTE, sets: 20 })).toBe(false);
  });
});

test('sumXp of nothing is 0', () => {
  expect(sumXp([])).toBe(0);
});

test('xpToEarn promises exactly what a plain workout gives', () => {
  for (const planned of [true, false]) {
    for (const comeback of [true, false]) {
      for (const days of [0, 3]) {
        for (const dayCounted of [true, false]) {
          const now = { ...week, days, dayCounted, goalPaid: days === 3 };
          expect(xpToEarn({ planned, comeback }, now)).toBe(
            sumXp(earnXp({ ...workout, planned, comeback }, now)),
          );
        }
      }
    }
  }
});
