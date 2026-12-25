import { planProgress } from '@/lib/planProgress';

describe('planProgress', () => {
  test.each([
    ['a plan you just started', null, 6, { next: 0, progress: 0 }],
    // "Day 4 of 6 · 50% complete" in Figma
    ['three days done', 2, 6, { next: 3, progress: 0.5 }],
    ['the last day done: it starts again', 5, 6, { next: 0, progress: 0 }],
    ['a plan that got shorter since', 5, 3, { next: 0, progress: 0 }],
    ['a plan without days', null, 0, { next: 0, progress: 0 }],
  ])('%s', (_, lastDone, dayCount, expected) => {
    expect(planProgress(lastDone, dayCount)).toEqual(expected);
  });
});
