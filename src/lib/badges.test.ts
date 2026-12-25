import { BADGES, findEarned, progressOf, type BadgeId, type BadgeNumbers } from '@/lib/badges';

const nothing: BadgeNumbers = {
  workouts: 0,
  weeklyGoals: 0,
  bestStreak: 0,
  comebacks: 0,
  records: 0,
  groups: 0,
};

const badge = (id: BadgeId) => BADGES.find((item) => item.id === id)!;

test('there are 8 badges, each with its own id and name', () => {
  expect(BADGES).toHaveLength(8);
  expect(new Set(BADGES.map(({ id }) => id)).size).toBe(8);
  expect(new Set(BADGES.map(({ name }) => name)).size).toBe(8);
});

describe('findEarned', () => {
  test('nothing done yet, no badge', () => {
    expect(findEarned(nothing)).toEqual([]);
  });

  test.each<[BadgeId, keyof BadgeNumbers, number]>([
    ['first-rep', 'workouts', 1],
    ['week-one', 'weeklyGoals', 1],
    ['iron-habit', 'bestStreak', 30],
    ['comeback-kid', 'comebacks', 1],
    ['pr-hunter', 'records', 1],
    ['ten-down', 'workouts', 10],
    ['fifty-strong', 'workouts', 50],
    ['crew-starter', 'groups', 1],
  ])('%s: exactly at %s = %i', (id, number, goal) => {
    expect(findEarned({ ...nothing, [number]: goal - 1 })).not.toContain(id);
    expect(findEarned({ ...nothing, [number]: goal })).toContain(id);
    expect(findEarned({ ...nothing, [number]: goal + 1 })).toContain(id);
  });

  test('one number can earn several badges', () => {
    expect(findEarned({ ...nothing, workouts: 50 })).toEqual([
      'first-rep',
      'ten-down',
      'fifty-strong',
    ]);
  });
});

test('progress stops at the goal', () => {
  expect(progressOf(badge('ten-down'), { ...nothing, workouts: 7 })).toBe(7);
  expect(progressOf(badge('ten-down'), { ...nothing, workouts: 23 })).toBe(10);
  expect(progressOf(badge('iron-habit'), nothing)).toBe(0);
});
