import {
  formatRest,
  formatSet,
  formatSets,
  formatWeight,
  parseReps,
  parseWeight,
  REST_OPTIONS,
} from '@/lib/sets';

test('formatRest', () => {
  expect(REST_OPTIONS.map(formatRest)).toEqual([
    '30 sec',
    '1 min',
    '1 min 30 sec',
    '2 min',
    '3 min',
    '4 min',
    '5 min',
  ]);
  expect(formatRest(0)).toBe('0 sec');
});

test('formatWeight leaves out decimals that say nothing', () => {
  expect([60, 62.5, 1.25, 0.1 + 0.2].map(formatWeight)).toEqual(['60', '62.5', '1.25', '0.3']);
});

describe('formatSets', () => {
  const sets = (...list: [number, number | null][]) =>
    list.map(([reps, weight]) => ({ reps, weight }));

  test.each([
    ['3 × 10', sets([10, null], [10, null], [10, null])],
    ['3 × 6–10', sets([10, null], [8, null], [6, null])],
    ['2 × 10 · 60 kg', sets([10, 60], [10, 60])],
    ['4 × 6–10 · 60–75 kg', sets([10, 60], [8, 70], [8, 70], [6, 75])],
    // Some sets have no weight yet.
    ['2 × 5 · 100 kg', sets([5, null], [5, 100])],
    ['1 × 30', sets([30, null])],
  ])('%s', (expected, list) => {
    expect(formatSets(list)).toBe(expected);
  });
});

describe('parseReps', () => {
  test.each([
    ['10', 10],
    [' 8 ', 8],
    ['100', 100],
    ['', undefined],
    ['0', undefined],
    ['1000', undefined],
    ['8.5', undefined],
    ['-5', undefined],
    ['ten', undefined],
  ])('"%s" is %p', (text, expected) => {
    expect(parseReps(text)).toBe(expected);
  });
});

describe('parseWeight', () => {
  test.each([
    ['60', 60],
    ['62.5', 62.5],
    ['62,5', 62.5],
    // While you are still typing "62.5"
    ['62.', 62],
    ['.5', 0.5],
    ['1.256', 1.26],
    ['', null],
    ['  ', null],
    ['0', null],
    ['.', undefined],
    ['1.2.3', undefined],
    ['12345', undefined],
    ['-20', undefined],
    ['60 kg', undefined],
  ])('"%s" is %p', (text, expected) => {
    expect(parseWeight(text)).toBe(expected);
  });
});

test('formatSet writes one set, with or without weight', () => {
  expect(formatSet({ weight: 62.5, reps: 8 })).toBe('62.5 kg × 8');
  expect(formatSet({ weight: null, reps: 12 })).toBe('12 reps');
});
