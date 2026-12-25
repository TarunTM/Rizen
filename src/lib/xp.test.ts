import { earnXp, levelOf, sumXp, xpToEarn } from '@/lib/xp';

const MINUTE = 60_000;

/** A normal planned workout. Each test changes only what it is about. */
const workout = {
  durationMs: 45 * MINUTE,
  sets: 15,
  planned: true,
  comeback: false,
  records: 0,
  goalReached: false,
};

describe('earnXp', () => {
  test('a planned workout gives 100', () => {
    expect(earnXp(workout)).toEqual([{ for: 'planned', xp: 100 }]);
  });

  test('an empty workout gives 60', () => {
    expect(earnXp({ ...workout, planned: false })).toEqual([{ for: 'unplanned', xp: 60 }]);
  });

  test('a Comeback gives 75 more, also without a plan', () => {
    expect(sumXp(earnXp({ ...workout, comeback: true }))).toBe(175);
    expect(sumXp(earnXp({ ...workout, planned: false, comeback: true }))).toBe(135);
  });

  test('each record gives 25, up to 3 of them', () => {
    const xpFor = (records: number) =>
      earnXp({ ...workout, records }).find((part) => part.for === 'records')?.xp;

    expect([0, 1, 2, 3, 4, 12].map(xpFor)).toEqual([undefined, 25, 50, 75, 75, 75]);
  });

  test('reaching the weekly goal gives 150', () => {
    expect(sumXp(earnXp({ ...workout, goalReached: true }))).toBe(250);
  });

  test('everything at once, in the order the summary shows it', () => {
    const parts = earnXp({ ...workout, comeback: true, records: 2, goalReached: true });

    expect(parts).toEqual([
      { for: 'planned', xp: 100 },
      { for: 'comeback', xp: 75 },
      { for: 'records', xp: 50 },
      { for: 'weekly goal', xp: 150 },
    ]);
    expect(sumXp(parts)).toBe(375);
  });
});

describe('anti-cheat', () => {
  const everything = { ...workout, comeback: true, records: 3, goalReached: true };

  test('less than 10 minutes earns nothing, not even a bonus', () => {
    expect(earnXp({ ...everything, durationMs: 10 * MINUTE - 1 })).toEqual([]);
    expect(earnXp({ ...everything, durationMs: 10 * MINUTE })).toHaveLength(4);
  });

  test('fewer than 3 ticked sets earn nothing, not even a bonus', () => {
    expect(earnXp({ ...everything, sets: 2 })).toEqual([]);
    expect(earnXp({ ...everything, sets: 3 })).toHaveLength(4);
  });

  test('more sets or more time never give more', () => {
    expect(earnXp({ ...workout, sets: 60, durationMs: 180 * MINUTE })).toEqual(earnXp(workout));
  });
});

test('sumXp of nothing is 0', () => {
  expect(sumXp([])).toBe(0);
});

test('xpToEarn promises exactly what a plain workout gives', () => {
  for (const planned of [true, false]) {
    for (const comeback of [true, false]) {
      expect(xpToEarn({ planned, comeback })).toBe(sumXp(earnXp({ ...workout, planned, comeback })));
    }
  }
});

describe('levelOf', () => {
  test('you start at level 1, which needs 500', () => {
    expect(levelOf(0)).toEqual({ level: 1, xp: 0, target: 500 });
    expect(levelOf(499)).toEqual({ level: 1, xp: 499, target: 500 });
  });

  test('a full bar moves you up, and the next one starts empty', () => {
    expect(levelOf(500)).toEqual({ level: 2, xp: 0, target: 750 });
    expect(levelOf(1249)).toEqual({ level: 2, xp: 749, target: 750 });
    expect(levelOf(1250)).toEqual({ level: 3, xp: 0, target: 1000 });
  });

  test('level n needs 500 + 250 × (n − 1)', () => {
    let total = 0;
    for (let level = 1; level <= 100; level++) {
      expect(levelOf(total)).toEqual({ level, xp: 0, target: 500 + 250 * (level - 1) });
      total += 500 + 250 * (level - 1);
    }
  });

  test('more XP never means a lower level', () => {
    let last = levelOf(0);
    for (let total = 0; total <= 50_000; total += 25) {
      const now = levelOf(total);
      expect(now.level).toBeGreaterThanOrEqual(last.level);
      expect(now.xp).toBeLessThan(now.target);
      last = now;
    }
  });
});
