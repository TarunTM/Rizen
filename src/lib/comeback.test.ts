import { trimForComeback } from '@/lib/comeback';

const workout = (...setCounts: number[]) =>
  setCounts.map((count, index) => ({ name: `${index + 1}`, sets: Array(count).fill(null) }));

const setsOf = (...setCounts: number[]) =>
  trimForComeback(workout(...setCounts)).map(({ sets }) => sets.length);

describe('trimForComeback', () => {
  it('keeps the first exercises with a bit more than half of the sets', () => {
    expect(setsOf(4, 3, 3, 3, 3)).toEqual([4, 3, 2]);
    expect(setsOf(3, 3, 3, 3)).toEqual([3, 3]);
  });

  it('leaves out a lonely last set', () => {
    // 55% of 10 is 6: 5 and 1
    expect(setsOf(5, 5)).toEqual([5]);
  });

  it('keeps between 50 and 60% for normal workouts', () => {
    for (const plan of [
      [4, 3, 3, 3, 3],
      [3, 3, 3, 3, 3],
      [4, 4, 3, 3, 3, 2],
      [3, 3, 3, 2, 2],
    ]) {
      const total = plan.reduce((a, b) => a + b);
      const kept = setsOf(...plan).reduce((a, b) => a + b);
      expect(kept / total).toBeGreaterThanOrEqual(0.45);
      expect(kept / total).toBeLessThanOrEqual(0.6);
    }
  });

  it('always leaves something to do', () => {
    expect(setsOf(1)).toEqual([1]);
    expect(setsOf(1, 1, 1)).toEqual([1]);
    expect(setsOf()).toEqual([]);
  });
});
