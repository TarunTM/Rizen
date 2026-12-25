import { formatRest, formatSet, formatSets, parseReps, REST_OPTIONS } from '@/lib/sets';
import { parseWeight } from '@/lib/units';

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

describe('formatSet', () => {
  it('writes one set, with or without weight', () => {
    expect(formatSet({ weight: 62.5, reps: 8 }, 'kg')).toBe('62.5 kg × 8');
    expect(formatSet({ weight: null, reps: 12 }, 'kg')).toBe('12 reps');
  });

  it('writes pounds if you prefer those', () => {
    expect(formatSet({ weight: 60, reps: 8 }, 'lb')).toBe('132.3 lb × 8');
    expect(formatSet({ weight: null, reps: 12 }, 'lb')).toBe('12 reps');
  });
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
    expect(formatSets(list, 'kg')).toBe(expected);
  });

  it('writes pounds if you prefer those', () => {
    const lb = (text: string) => parseWeight(text, 'lb')!;
    expect(formatSets(sets([10, lb('135')], [8, lb('155')]), 'lb')).toBe('2 × 8–10 · 135–155 lb');
    expect(formatSets(sets([10, null]), 'lb')).toBe('1 × 10');
  });

  it('shows one weight if two of them read the same', () => {
    // The first one was typed in kg, the second one in lb.
    expect(formatSets(sets([10, 60], [10, parseWeight('132.3', 'lb')!]), 'lb')).toBe(
      '2 × 10 · 132.3 lb',
    );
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
