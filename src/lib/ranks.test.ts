import { rankAfter, rankOf, RANKS } from '@/lib/ranks';
import { levelOf, xpToReach } from '@/lib/xp';

describe('rankOf', () => {
  test('there is no rank before the first workout', () => {
    expect(rankOf(1, false)).toBeNull();
  });

  test('the first workout unlocks Iron, even without XP', () => {
    expect(rankOf(levelOf(0).level, true)?.name).toBe('Iron');
  });

  test.each([
    [2, 'Iron'],
    [3, 'Bronze'],
    [5, 'Bronze'],
    [6, 'Silver'],
    [9, 'Silver'],
    [10, 'Gold'],
    [14, 'Diamond'],
    [18, 'Diamond'],
    [19, 'Elite Rizen'],
    [60, 'Elite Rizen'],
  ])('level %p is %p', (level, name) => {
    expect(rankOf(level, true)?.name).toBe(name);
  });
});

test('rankAfter is the next one, until the highest', () => {
  expect(rankAfter(null)?.name).toBe('Iron');
  expect(rankAfter(RANKS[0])?.name).toBe('Bronze');
  expect(rankAfter(RANKS[5])).toBeNull();
});

test('xpToReach is exactly where the level starts', () => {
  expect([1, 2, 3, 6].map(xpToReach)).toEqual([0, 500, 1250, 5000]);
  for (const { level } of RANKS) {
    expect(levelOf(xpToReach(level)).level).toBe(level);
    if (level > 1) expect(levelOf(xpToReach(level) - 1).level).toBe(level - 1);
  }
});
