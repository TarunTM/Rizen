/** Weekdays as in the database: 0 = Monday to 6 = Sunday. */
export const WEEKDAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

/** The streak needs at least 2 workout days a week, and at least 1 day to recover. */
export const MIN_WORKOUT_DAYS = 2;
export const MAX_WORKOUT_DAYS = 6;

/** 2 to 6, to choose from */
export const DAYS_PER_WEEK = Array.from(
  { length: MAX_WORKOUT_DAYS - MIN_WORKOUT_DAYS + 1 },
  (_, index) => MIN_WORKOUT_DAYS + index,
);

/** Rest is spread over the week, so hard days don't pile up. */
const SUGGESTED_REST_DAYS: Record<number, number[]> = {
  2: [1, 2, 4, 5, 6],
  3: [1, 3, 5, 6],
  4: [2, 5, 6],
  5: [2, 6],
  6: [6],
};

export function suggestRestDays(workoutDays: number): number[] {
  const days = Math.min(Math.max(workoutDays, MIN_WORKOUT_DAYS), MAX_WORKOUT_DAYS);
  return SUGGESTED_REST_DAYS[days] ?? [];
}

/** Every weekday that is not a rest day. */
export function toWorkoutDays(restDays: number[]): number[] {
  return WEEKDAYS.map((_, day) => day).filter((day) => !restDays.includes(day));
}

/** "Mon, Wed, Fri" */
export function formatWeekdays(days: number[]): string {
  return days.map((day) => WEEKDAYS[day]?.slice(0, 3)).join(', ');
}
