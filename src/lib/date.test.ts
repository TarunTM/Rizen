import {
  addDays,
  daysBetween,
  formatClock,
  formatComingDay,
  formatDate,
  formatDay,
  formatDuration,
  formatFullDate,
  formatHours,
  formatLongDay,
  formatMoment,
  formatMonth,
  formatPastDay,
  formatTime,
  mondayOf,
  startOfDay,
  toDate,
  toDay,
  weekdayOf,
} from '@/lib/date';

describe('days', () => {
  it('turns a moment into the calendar day of the user', () => {
    expect(toDay(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31');
    expect(toDay(new Date(2027, 0, 1, 0, 0))).toBe('2027-01-01');
  });

  it('goes back and forth without changing the day', () => {
    expect(toDay(toDate('2026-03-01'))).toBe('2026-03-01');
  });

  it('starts a day at midnight', () => {
    expect(startOfDay('2026-12-26')).toEqual(new Date(2026, 11, 26, 0, 0, 0, 0));
  });

  it('counts across months, years and leap days', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(daysBetween('2026-12-26', '2027-01-02')).toBe(7);
    expect(daysBetween('2026-12-26', '2026-12-26')).toBe(0);
    expect(daysBetween('2026-12-26', '2026-12-25')).toBe(-1);
  });

  it('never skips or repeats a day in a whole year, whatever the clocks do', () => {
    let day = '2026-01-01';
    const seen = new Set<string>();
    for (let count = 0; count < 365; count++) {
      seen.add(day);
      day = addDays(day, 1);
    }
    expect(seen.size).toBe(365);
    expect(day).toBe('2027-01-01');
  });

  it('starts the week on Monday', () => {
    // 26 December 2026 is a Saturday.
    expect(weekdayOf('2026-12-26')).toBe(5);
    expect(mondayOf('2026-12-26')).toBe('2026-12-21');
    expect(mondayOf('2026-12-21')).toBe('2026-12-21');
    expect(mondayOf('2026-12-27')).toBe('2026-12-21');
  });
});

describe('writing dates and times', () => {
  it('writes the day, with the year only if it is another one', () => {
    expect(formatDay('2026-05-17', '2026-12-26')).toBe('Sun 17 May');
    expect(formatDay('2025-05-17', '2026-12-26')).toBe('Sat 17 May 2025');
  });

  it('writes a day or a month in other ways', () => {
    expect(formatDate('2026-09-07')).toBe('7 Sep');
    expect(formatLongDay('2026-12-26')).toBe('Saturday 26 December');
    expect(formatMonth('2026-12-26')).toBe('December 2026');
  });

  it('writes a day in the past', () => {
    expect(formatPastDay('2026-12-26', '2026-12-26')).toBe('Today');
    expect(formatPastDay('2026-12-25', '2026-12-26')).toBe('Yesterday');
    expect(formatPastDay('2026-12-24', '2026-12-26')).toBe('Thu 24 Dec');
  });

  it('writes a day in the week ahead', () => {
    expect(formatComingDay('2026-12-27', '2026-12-26')).toBe('tomorrow');
    expect(formatComingDay('2026-12-28', '2026-12-26')).toBe('on Monday');
    expect(formatComingDay('2027-01-01', '2026-12-31')).toBe('tomorrow');
  });

  it('writes the time with AM and PM', () => {
    expect(formatTime(new Date(2026, 0, 1, 9, 12))).toBe('9:12 AM');
    expect(formatTime(new Date(2026, 0, 1, 0, 5))).toBe('12:05 AM');
    expect(formatTime(new Date(2026, 0, 1, 12, 0))).toBe('12:00 PM');
    expect(formatTime(new Date(2026, 0, 1, 18, 30))).toBe('6:30 PM');
  });

  it('writes a moment in the past', () => {
    const now = new Date(2026, 11, 26, 10, 0);
    expect(formatMoment(new Date(2026, 11, 26, 9, 12), now)).toBe('today at 9:12 AM');
    expect(formatMoment(new Date(2026, 11, 25, 18, 40), now)).toBe('yesterday at 6:40 PM');
    expect(formatMoment(new Date(2026, 11, 21, 18, 40), now)).toBe('on Mon 21 Dec at 6:40 PM');
  });

  it('writes a running clock', () => {
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(42_900)).toBe('0:42');
    expect(formatClock((52 * 60 + 18) * 1000)).toBe('52:18');
    expect(formatClock((3600 + 4 * 60 + 9) * 1000)).toBe('1:04:09');
    expect(formatClock(-5000)).toBe('0:00');
  });

  it('writes a length of time in words', () => {
    expect(formatDuration(42 * 60_000)).toBe('42 min');
    expect(formatDuration(20_000)).toBe('1 min');
    expect(formatDuration(65 * 60_000)).toBe('1 h 5 min');
    expect(formatDuration(120 * 60_000)).toBe('2 h');
  });

  it('writes a long time in hours', () => {
    const hours = (count: number) => formatHours(count * 3_600_000);
    expect([0, 0.71, 1, 9.54, 9.96, 128.4, 1250].map(hours)).toEqual([
      '0',
      '0.7',
      '1',
      '9.5',
      '10',
      '128',
      '1,250',
    ]);
  });

  it('writes a date from another year', () => {
    expect(formatFullDate('2026-12-09')).toBe('9 Dec 2026');
  });
});
