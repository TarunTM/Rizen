import { averageAt, parseBodyWeight, parseSteps, weekChange } from '@/lib/daily';

describe('parseBodyWeight', () => {
  test('reads kg, also with a comma', () => {
    expect(parseBodyWeight('70.5', 'kg')).toBe(70.5);
    expect(parseBodyWeight('70,5', 'kg')).toBe(70.5);
  });

  test('turns lb into kg', () => {
    expect(parseBodyWeight('155', 'lb')).toBeCloseTo(70.31, 2);
  });

  test('an empty field is no weight', () => {
    expect(parseBodyWeight(' ', 'kg')).toBeNull();
  });

  test.each(['0', '7', '705', 'abc', '-70'])('%p is a mistake', (text) => {
    expect(parseBodyWeight(text, 'kg')).toBeUndefined();
  });
});

describe('parseSteps', () => {
  test('reads a number with or without separators', () => {
    expect(['8240', '8,240', ' 8.240 ', '0'].map(parseSteps)).toEqual([8240, 8240, 8240, 0]);
  });

  test('an empty field is no steps, a wrong one is a mistake', () => {
    expect(parseSteps('')).toBeNull();
    expect(['abc', '-5', '200001', ','].map(parseSteps)).toEqual(Array(4).fill(undefined));
  });
});

describe('the 7-day average', () => {
  const values = [
    { day: '2026-12-10', value: 72 },
    { day: '2026-12-13', value: 71 },
    { day: '2026-12-18', value: 70 },
    { day: '2026-12-20', value: 69 },
  ];

  test('counts only the days you logged, in the last 7', () => {
    expect(averageAt(values, '2026-12-20')).toBe(69.5);
    // The 13th is 6 days before the 19th, so it still counts. The 20th is later.
    expect(averageAt(values, '2026-12-19')).toBe(70.5);
  });

  test('is empty without a day in that week', () => {
    expect(averageAt(values, '2026-12-01')).toBeNull();
    expect(averageAt([], '2026-12-20')).toBeNull();
  });

  test('weekChange compares it with the week before', () => {
    expect(weekChange(values, '2026-12-20')).toBe(-2);
    expect(weekChange(values.slice(2), '2026-12-20')).toBeNull();
  });
});
