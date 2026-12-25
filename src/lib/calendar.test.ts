import { addMonths, lastDayOf, monthOf, weeksOf } from '@/lib/calendar';

test('goes from month to month', () => {
  expect(monthOf('2026-12-26')).toBe('2026-12-01');
  expect(addMonths('2026-12-01', 1)).toBe('2027-01-01');
  expect(addMonths('2027-01-01', -1)).toBe('2026-12-01');
  expect(addMonths('2027-01-01', -14)).toBe('2025-11-01');
});

test('knows how long a month is', () => {
  expect(lastDayOf('2026-12-01')).toBe('2026-12-31');
  expect(lastDayOf('2027-02-01')).toBe('2027-02-28');
  expect(lastDayOf('2028-02-01')).toBe('2028-02-29');
});

describe('weeksOf', () => {
  test('starts on Monday and leaves other months empty', () => {
    // 1 December 2026 is a Tuesday, the 31st is a Thursday.
    const weeks = weeksOf('2026-12-01');
    expect(weeks).toHaveLength(5);
    expect(weeks[0]).toEqual([
      null,
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
      '2026-12-06',
    ]);
    expect(weeks[4]!.slice(2)).toEqual(['2026-12-30', '2026-12-31', null, null, null]);
  });

  test('has every day once, in order, for ten years', () => {
    for (let month = '2024-01-01'; month < '2034-01-01'; month = addMonths(month, 1)) {
      const weeks = weeksOf(month);
      const days = weeks.flat().filter((day) => day !== null);
      expect(days).toHaveLength(Number(lastDayOf(month).slice(8)));
      expect([...days].sort()).toEqual(days);
      expect(weeks.every((week) => week.length === 7 && week.some(Boolean))).toBe(true);
    }
  });
});
