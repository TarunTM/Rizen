import { addDays, daysBetween, weekdayOf } from '@/lib/date';
import { pastSeasons, seasonOf, weeksLeft, yourSeason } from '@/lib/season';

describe('seasonOf', () => {
  test('starts on the first Monday of March, July and November', () => {
    expect(seasonOf('2026-12-31')).toEqual({
      name: 'Winter Arc',
      year: 2026,
      start: '2026-11-02',
      end: '2027-02-28',
    });
    expect(seasonOf('2027-03-01').name).toBe('Summer Arc');
    expect(seasonOf('2027-07-05').name).toBe('Monsoon Arc');
  });

  test('the days before the first Monday still belong to the season before', () => {
    expect(seasonOf('2027-07-04').name).toBe('Summer Arc');
    expect(seasonOf('2027-07-05').start).toBe('2027-07-05');
  });

  test('winter goes on in the new year', () => {
    expect(seasonOf('2027-01-15')).toEqual(seasonOf('2026-11-02'));
  });

  test('every day of 12 years is in one season, of 17 or 18 whole weeks', () => {
    let season = seasonOf('2026-01-01');
    for (let day = '2026-01-01'; day < '2038-01-01'; day = addDays(day, 1)) {
      if (day > season.end) {
        expect(seasonOf(day).start).toBe(day);
        season = seasonOf(day);
      }
      expect(seasonOf(day)).toEqual(season);
      expect(weekdayOf(season.start)).toBe(0);
      expect([17 * 7, 18 * 7]).toContain(daysBetween(season.start, season.end) + 1);
    }
  });
});

describe('yourSeason', () => {
  test('is the normal one if you have at least 12 weeks', () => {
    // 12 weeks before the end
    expect(yourSeason('2027-03-01', '2026-12-07').start).toBe('2027-03-01');
  });

  test('with less, your rank stays through the next season', () => {
    const both = { start: '2026-11-02', end: '2027-07-04' };
    expect(yourSeason('2026-12-31', '2026-12-08')).toMatchObject({ ...both, name: 'Winter Arc' });
    expect(yourSeason('2027-05-01', '2026-12-08')).toMatchObject({ ...both, name: 'Summer Arc' });
    expect(yourSeason('2027-07-05', '2026-12-08')).toEqual(seasonOf('2027-07-05'));
  });

  test('without a workout it is the one of today', () => {
    expect(yourSeason('2026-12-31', null)).toEqual(seasonOf('2026-12-31'));
  });
});

describe('pastSeasons', () => {
  test('has nothing in your first one', () => {
    expect(pastSeasons('2026-12-31', '2026-11-05')).toEqual([]);
    expect(pastSeasons('2026-12-31', null)).toEqual([]);
  });

  test('the newest comes first', () => {
    const past = pastSeasons('2027-12-01', '2026-11-05');
    expect(past.map(({ name, year }) => `${name} ${year}`)).toEqual([
      'Monsoon Arc 2027',
      'Summer Arc 2027',
      'Winter Arc 2026',
    ]);
  });

  test('two that count as one are called after the last', () => {
    expect(pastSeasons('2027-07-10', '2027-02-01')).toEqual([
      { name: 'Summer Arc', year: 2027, start: '2026-11-02', end: '2027-07-04' },
    ]);
  });
});

test('weeksLeft counts this week too', () => {
  const season = seasonOf('2026-12-31');
  expect(weeksLeft(season, '2026-11-02')).toBe(17);
  expect(weeksLeft(season, '2027-02-22')).toBe(1);
  expect(weeksLeft(season, '2027-02-28')).toBe(1);
});
