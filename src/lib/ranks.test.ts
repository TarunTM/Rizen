import { rankAfter, rankOf, RANKS, stepProgress } from '@/lib/ranks';

test('the 16 ranks, as in the table in Figma', () => {
  expect(RANKS.map(({ name, xp }) => [name, xp])).toEqual([
    ['Iron 1', 0],
    ['Iron 2', 150],
    ['Iron 3', 300],
    ['Bronze 1', 450],
    ['Bronze 2', 700],
    ['Bronze 3', 950],
    ['Silver 1', 1200],
    ['Silver 2', 1550],
    ['Silver 3', 1900],
    ['Gold 1', 2250],
    ['Gold 2', 2700],
    ['Gold 3', 3150],
    ['Diamond 1', 3600],
    ['Diamond 2', 4200],
    ['Diamond 3', 4800],
    ['Elite Rizen', 5400],
  ]);
});

describe('rankOf', () => {
  test('there is no rank before the first workout', () => {
    expect(rankOf(0, false)).toBeNull();
  });

  test('the first workout unlocks Iron 1, even without XP', () => {
    expect(rankOf(0, true)?.name).toBe('Iron 1');
  });

  test('every rank starts exactly at its XP', () => {
    RANKS.forEach((rank, index) => {
      expect(rankOf(rank.xp, true)).toBe(rank);
      if (index > 0) expect(rankOf(rank.xp - 1, true)).toBe(RANKS[index - 1]);
    });
  });

  test('full weeks make you Elite Rizen in week 12', () => {
    expect(rankOf(11 * 450, true)?.name).toBe('Diamond 3');
    expect(rankOf(12 * 450, true)?.name).toBe('Elite Rizen');
    expect(rankOf(50_000, true)?.name).toBe('Elite Rizen');
  });
});

test('rankAfter is the next one, until the highest', () => {
  expect(rankAfter(null)?.name).toBe('Iron 1');
  expect(rankAfter(RANKS[2]!)?.name).toBe('Bronze 1');
  expect(rankAfter(RANKS[15]!)).toBeNull();
});

test('stepProgress counts from the start of your rank', () => {
  expect(stepProgress(0)).toEqual({ xp: 0, target: 150 });
  expect(stepProgress(1450)).toEqual({ xp: 250, target: 350 });
  expect(stepProgress(1550)).toEqual({ xp: 0, target: 350 });
  expect(stepProgress(5399)).toEqual({ xp: 599, target: 600 });
  expect(stepProgress(5900)).toEqual({ xp: 500, target: null });
});
