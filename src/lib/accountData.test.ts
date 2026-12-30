import {
  mergePart,
  printOf,
  type PlanData,
  type PlansData,
  type ProfileData,
} from '@/lib/accountData';

const profile = (changes: Partial<ProfileData> = {}): ProfileData => ({
  name: null,
  goal: null,
  experience: null,
  weeklyGoal: null,
  goalWeek: null,
  goalOfWeek: null,
  units: 'kg',
  stepGoal: 8000,
  reminderTime: null,
  nudges: true,
  character: null,
  hadGroup: false,
  onboarded: false,
  ...changes,
});

const plan = (id: string, name = id): PlanData => ({
  id,
  name,
  goal: 'general',
  source: 'user',
  restDays: [],
  days: [],
});

const plans = (changes: Partial<PlansData> = {}): PlansData => ({
  currentId: null,
  plans: [],
  schedule: [],
  ...changes,
});

describe('printOf', () => {
  test('doesn’t care about the order of fields, also deep inside', () => {
    expect(printOf({ a: 1, b: [{ c: 2, d: null }] })).toBe(
      printOf({ b: [{ d: null, c: 2 }], a: 1 }),
    );
  });

  test('cares about values and the order of a list', () => {
    expect(printOf([1, 2])).not.toBe(printOf([2, 1]));
    expect(printOf({ a: 1 })).not.toBe(printOf({ a: 2 }));
  });
});

describe('profile', () => {
  const phone = profile({ name: 'Ace', units: 'lb' });
  const account = profile({ name: 'Tarun', goal: 'strength', hadGroup: true });

  test('the goal that a week keeps is the one of the newest week', () => {
    const older = profile({ goalWeek: '2026-12-21', goalOfWeek: 3 });
    const newer = profile({ goalWeek: '2026-12-28', goalOfWeek: 5 });
    for (const first of [true, false]) {
      expect(mergePart('profile', older, newer, first)).toMatchObject(newer);
      expect(mergePart('profile', newer, older, first)).toMatchObject(newer);
    }
  });

  test('the first time, your account wins', () => {
    expect(mergePart('profile', phone, account, true)).toEqual(account);
  });

  test('a name you typed before you had an account isn’t lost', () => {
    expect(mergePart('profile', phone, profile(), true).name).toBe('Ace');
  });

  test('the first questions are only asked once, on whichever phone', () => {
    const answered = profile({ onboarded: true });
    expect(mergePart('profile', profile(), answered, false).onboarded).toBe(true);
    expect(mergePart('profile', answered, profile(), true).onboarded).toBe(true);
    // An older version of the app didn't know them.
    const { onboarded: _, ...old } = profile();
    expect(mergePart('profile', profile(), old as ProfileData, true).onboarded).toBe(false);
  });

  test('later, the phone wins, but fills its gaps', () => {
    expect(mergePart('profile', phone, account, false)).toEqual(
      profile({ name: 'Ace', units: 'lb', goal: 'strength', hadGroup: true }),
    );
  });
});

describe('plans', () => {
  const phone = plans({
    currentId: 'a',
    plans: [plan('a', 'New name'), plan('b')],
    schedule: [{ from: '2026-12-28', restDays: [6] }],
  });
  const account = plans({
    currentId: 'c',
    plans: [plan('a', 'Old name'), plan('c')],
    schedule: [{ from: '2026-11-02', restDays: [5, 6] }],
  });

  test('keeps the plans of both', () => {
    const { plans: all } = mergePart('plans', phone, account, false);
    expect(all.map(({ name }) => name)).toEqual(['New name', 'b', 'c']);
  });

  test('the first time, you follow the plan of your account, with its rest days', () => {
    const { currentId, schedule } = mergePart('plans', phone, account, true);
    expect(currentId).toBe('c');
    expect(schedule).toEqual(account.schedule);
  });

  test('an account that never had a plan doesn’t stop the one on the phone', () => {
    const { currentId, schedule } = mergePart('plans', phone, plans(), true);
    expect(currentId).toBe('a');
    expect(schedule).toEqual(phone.schedule);
  });
});

test('days: keeps the numbers of both, also on the same day', () => {
  const merged = mergePart(
    'days',
    [
      { day: '2026-12-28', weight: 70, steps: null, stepsCounted: null },
      { day: '2026-12-27', weight: 71, steps: null, stepsCounted: null },
    ],
    [
      { day: '2026-12-26', weight: 72, steps: null, stepsCounted: null },
      { day: '2026-12-28', weight: 69, steps: 5000, stepsCounted: 4800 },
    ],
    false,
  );
  expect(merged).toEqual([
    { day: '2026-12-26', weight: 72, steps: null, stepsCounted: null },
    { day: '2026-12-27', weight: 71, steps: null, stepsCounted: null },
    { day: '2026-12-28', weight: 70, steps: 5000, stepsCounted: 4800 },
  ]);
});

test('badges: nobody loses one, and the first date counts', () => {
  expect(
    mergePart(
      'badges',
      [{ badgeId: 'first-rep', unlockedAt: 200 }],
      [
        { badgeId: 'first-rep', unlockedAt: 100 },
        { badgeId: 'comeback-kid', unlockedAt: 300 },
      ],
      false,
    ),
  ).toEqual([
    { badgeId: 'comeback-kid', unlockedAt: 300 },
    { badgeId: 'first-rep', unlockedAt: 100 },
  ]);
});
