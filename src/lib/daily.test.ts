import {
  averageAt,
  parseBodyWeight,
  parseSteps,
  stepsOf,
  toCountedSteps,
  weekChange,
  weightScale,
} from '@/lib/daily';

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

describe('the scale of the weight graph', () => {
  test('fits what you logged, with lines at round weights', () => {
    expect(weightScale([72, 69.5], 'kg')).toEqual({ min: 69.5, max: 72, lines: [70, 71, 72] });
  });

  test('at least 2 kg, also when nothing changed', () => {
    expect(weightScale([70, 70], 'kg')).toEqual({ min: 69, max: 71, lines: [69, 70, 71] });
  });

  test('fewer lines for a bigger change', () => {
    expect(weightScale([68, 81], 'kg').lines).toEqual([70, 75, 80]);
    expect(weightScale([20, 400], 'kg').lines).toEqual([100, 200, 300, 400]);
  });

  test('in lb', () => {
    expect(weightScale([69.5, 72], 'lb').lines).toEqual([154, 155, 156, 157, 158]);
  });

  test('always at least two lines, or you could not read it', () => {
    for (let low = 40; low < 60; low += 0.7) {
      for (let range = 0; range < 60; range += 0.7) {
        for (const units of ['kg', 'lb'] as const) {
          expect(weightScale([low, low + range], units).lines.length).toBeGreaterThan(1);
        }
      }
    }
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

describe('steps your phone counted', () => {
  test('the higher number of the two is shown', () => {
    expect(stepsOf(5100, 8240)).toBe(8240);
    expect(stepsOf(9000, 3000)).toBe(9000);
  });

  test('one of them is enough', () => {
    expect(stepsOf(5100, null)).toBe(5100);
    expect(stepsOf(null, 3000)).toBe(3000);
    expect(stepsOf(null, null)).toBeNull();
  });

  test('a day nobody counted stays empty, so you can type it', () => {
    expect(
      toCountedSteps([
        { startTime: '2026-12-24T00:00', count: 6240 },
        { startTime: '2026-12-25T00:00', count: 0 },
        { startTime: '2026-12-26T00:00:00', count: 812 },
      ]),
    ).toEqual([
      { day: '2026-12-24', value: 6240 },
      { day: '2026-12-26', value: 812 },
    ]);
  });
});
