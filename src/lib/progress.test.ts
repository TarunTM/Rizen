import { toPercent, toProgress } from '@/lib/progress';

describe('toProgress', () => {
  test('is the share of the goal that is done', () => {
    expect(toProgress(3, 5)).toBe(0.6);
    expect(toProgress(5, 5)).toBe(1);
  });

  test('stops at 1 when the goal is passed', () => {
    expect(toProgress(6, 5)).toBe(1);
  });

  test.each([
    [0, 5],
    [-1, 5],
    [3, 0],
    [3, -5],
    [NaN, 5],
    [3, NaN],
  ])('is 0 for %p out of %p', (value, max) => {
    expect(toProgress(value, max)).toBe(0);
  });
});

describe('toPercent', () => {
  test('never says 100% before the goal is reached', () => {
    expect(toPercent(toProgress(999, 1000))).toBe(99);
    expect(toPercent(toProgress(1000, 1000))).toBe(100);
  });

  test('gets every whole percent right, despite decimal maths', () => {
    for (let percent = 0; percent <= 100; percent++) {
      expect(toPercent(toProgress(percent, 100))).toBe(percent);
    }
  });
});
