import {
  formatWeekdays,
  MAX_WORKOUT_DAYS,
  MIN_WORKOUT_DAYS,
  suggestRestDays,
  toWorkoutDays,
} from '@/lib/week';

const workoutWeek = (days: number) => formatWeekdays(toWorkoutDays(suggestRestDays(days)));

describe('suggestRestDays', () => {
  test.each([
    [2, 'Mon, Thu'],
    [3, 'Mon, Wed, Fri'],
    [4, 'Mon, Tue, Thu, Fri'],
    [5, 'Mon, Tue, Thu, Fri, Sat'],
    [6, 'Mon, Tue, Wed, Thu, Fri, Sat'],
  ])('%p days a week trains on %s', (days, expected) => {
    expect(workoutWeek(days)).toBe(expected);
  });

  test('stays between 2 and 6 workout days', () => {
    expect(suggestRestDays(0)).toEqual(suggestRestDays(MIN_WORKOUT_DAYS));
    expect(suggestRestDays(7)).toEqual(suggestRestDays(MAX_WORKOUT_DAYS));
  });
});

test('toWorkoutDays returns the other days in order', () => {
  expect(toWorkoutDays([6, 2])).toEqual([0, 1, 3, 4, 5]);
});
