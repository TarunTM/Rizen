import { addDays, toDate, toDay, weekdayOf, type Day } from '@/lib/date';

/** A month is written as its first day: "2026-12-01". */
export type Month = Day;

export const monthOf = (day: Day): Month => `${day.slice(0, 7)}-01`;

/** The month before (-1), after (1) or further away */
export function addMonths(month: Month, count: number): Month {
  const date = toDate(month);
  date.setMonth(date.getMonth() + count);
  return toDay(date);
}

export const lastDayOf = (month: Month): Day => addDays(addMonths(month, 1), -1);

/** The rows of a calendar, from Monday to Sunday. Null is a place outside this month. */
export function weeksOf(month: Month): (Day | null)[][] {
  const weeks: (Day | null)[][] = [];
  const last = lastDayOf(month);
  for (let monday = addDays(month, -weekdayOf(month)); monday <= last; monday = addDays(monday, 7)) {
    weeks.push(
      Array.from({ length: 7 }, (_, index) => {
        const day = addDays(monday, index);
        return day >= month && day <= last ? day : null;
      }),
    );
  }
  return weeks;
}
