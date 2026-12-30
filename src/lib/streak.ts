import { addDays, daysBetween, mondayOf, weekdayOf, type Day } from '@/lib/date';
import { MIN_WORKOUT_DAYS, toWorkoutDays } from '@/lib/week';

/**
 * Your rest days, from a day on. Every change of plan adds an entry, the oldest comes first.
 * `restDays` is null while you have no plan.
 */
export type Schedule = { from: Day; restDays: number[] | null }[];

/** You earn one for each full week on plan, and can hold this many. */
export const MAX_FREEZES = 2;

const SUNDAY = 6;

export type DayResult =
  /** You did a workout, whatever the plan said. */
  | 'trained'
  /** A planned rest day */
  | 'rest'
  /** Missed, then done on the next rest day */
  | 'made up'
  /** Missed, and a freeze kept the streak */
  | 'frozen'
  /** Missed, but the next rest day to make up for it is still ahead */
  | 'open'
  | 'missed';

export type Streak = {
  /** Days on plan in a row */
  current: number;
  best: number;
  freezes: number;
  /** The oldest workout you can still make up for, and the day to do it */
  open: { missed: Day; catchUp: Day } | null;
  /** What happened on each day since your first plan */
  days: ReadonlyMap<Day, DayResult>;
};

/** The rest days that count on this day. Null without a plan. */
export function restDaysOn(schedule: Schedule, day: Day): number[] | null {
  const restDays = schedule.findLast(({ from }) => from <= day)?.restDays ?? null;
  // With (almost) only rest days, the streak would grow by itself.
  return restDays && toWorkoutDays(restDays).length >= MIN_WORKOUT_DAYS ? restDays : null;
}

export function isRestDay(schedule: Schedule, day: Day): boolean {
  return restDaysOn(schedule, day)?.includes(weekdayOf(day)) ?? false;
}

/** These add one to the streak. A frozen day only keeps it alive. */
export const isOnPlan = (result: DayResult | undefined) =>
  result === 'trained' || result === 'rest' || result === 'made up';

/**
 * Works out the streak from your whole history, day by day. Nothing is remembered in between, so
 * it can't get out of step with your workouts.
 *
 * - Each day on plan adds one: a workout on a workout day, or rest on a rest day.
 * - A streak starts with a workout. Resting alone doesn't start one.
 * - Swap day: a missed workout stays open until your next rest day. Train then, and both count.
 *   With more rest days in a row, any of them will do. Each one makes up for one workout.
 * - Otherwise a freeze is used by itself. Without one, the streak ends on the day you missed.
 */
export function getStreak(schedule: Schedule, trained: ReadonlySet<Day>, today: Day): Streak {
  const days = new Map<Day, DayResult>();
  /** Every day since the current streak started */
  let run: Day[] = [];
  /** The days on plan in it */
  let current = 0;
  /** Missed workouts you can still make up for, the oldest first */
  let open: Day[] = [];
  let best = 0;
  let freezes = 0;
  const rewardedWeeks = new Set<Day>();

  const endStreakOn = (missed: Day) => {
    days.set(missed, 'missed');
    // The next workout after it may already have started a new streak.
    const after = run.slice(run.indexOf(missed) + 1);
    const start = after.findIndex((day) => days.get(day) === 'trained');
    run = start < 0 ? [] : after.slice(start);
    current = run.filter((day) => isOnPlan(days.get(day))).length;
    // What you missed before that new start belongs to no streak.
    open = open.filter((day) => {
      if (run.includes(day)) return true;
      days.set(day, 'missed');
      return false;
    });
  };

  /** Decides about missed workouts, as soon as it is certain how they end. */
  const settle = (day: Day) => {
    if (open.length === 0) return;
    const restDays = restDaysToCatchUp(schedule, day).length;
    while (open.length > restDays + freezes) endStreakOn(open.shift()!);
    if (restDays > 0) return;
    for (const missed of open) days.set(missed, 'frozen');
    freezes -= open.length;
    open = [];
  };

  /** A freeze for a week with all seven days on plan. After a swap, that can also be a bit later. */
  const rewardWeek = (monday: Day) => {
    if (rewardedWeeks.has(monday)) return;
    for (let i = 0; i < 7; i++) if (!isOnPlan(days.get(addDays(monday, i)))) return;
    rewardedWeeks.add(monday);
    freezes = Math.min(freezes + 1, MAX_FREEZES);
  };

  for (let day = schedule[0]?.from ?? addDays(today, 1); day <= today; day = addDays(day, 1)) {
    // Without a plan there is nothing to keep to. The streak waits.
    if (!restDaysOn(schedule, day)) continue;
    const rests = isRestDay(schedule, day);

    if (trained.has(day)) {
      const missed = rests ? open.shift() : undefined;
      days.set(day, 'trained');
      run.push(day);
      current += 1;
      if (missed) {
        days.set(missed, 'made up');
        current += 1;
        rewardWeek(mondayOf(missed));
      }
    } else if (day === today && (!rests || open.length > 0)) {
      // There is still time for a workout, so nothing is decided yet.
      break;
    } else if (rests) {
      days.set(day, 'rest');
      if (run.length > 0) {
        run.push(day);
        current += 1;
      }
    } else if (run.length > 0) {
      days.set(day, 'open');
      open.push(day);
      run.push(day);
    } else {
      days.set(day, 'missed');
    }
    if (weekdayOf(day) === SUNDAY) rewardWeek(mondayOf(day));
    settle(day);
    // The highest number you ever saw. It never goes down again.
    best = Math.max(best, current);
  }

  const isOpenToday = isRestDay(schedule, today) && !trained.has(today);
  const catchUp = isOpenToday ? today : restDaysToCatchUp(schedule, today)[0];
  return {
    current,
    best,
    freezes,
    open: open[0] && catchUp ? { missed: open[0], catchUp } : null,
    days,
  };
}

/**
 * After this day, the rest days on which you can make up for a missed workout: the next ones in a
 * row. The workout day after them starts a new round.
 */
function restDaysToCatchUp(schedule: Schedule, after: Day): Day[] {
  let day = addDays(after, 1);
  if (!isRestDay(schedule, after)) {
    for (let i = 0; i < 6 && !isRestDay(schedule, day); i++) day = addDays(day, 1);
  }
  const restDays: Day[] = [];
  // Every plan has at least 2 workout days a week, so this always ends.
  for (; isRestDay(schedule, day); day = addDays(day, 1)) restDays.push(day);
  return restDays;
}

// ───────────────────────── The week ─────────────────────────

/** Days on which you train, from Monday to Sunday. Null without a plan. */
export function goalOfWeek(schedule: Schedule, day: Day): number | null {
  // The plan that counts at the end of the week: a first plan picked on Wednesday counts at once.
  const restDays = restDaysOn(schedule, addDays(mondayOf(day), 6));
  return restDays && toWorkoutDays(restDays).length;
}

/**
 * Your goal in the week of your very first workout. Only the workout days that are left count, so
 * starting on a Thursday doesn't mean you can't reach it.
 */
export function goalOfFirstWeek(schedule: Schedule, firstDay: Day, goal: number): number {
  const left = Array.from({ length: 7 - weekdayOf(firstDay) }, (_, i) => weekdayOf(firstDay) + i);
  const restDays = restDaysOn(schedule, addDays(mondayOf(firstDay), 6)) ?? [];
  const days = left.filter((weekday) => !restDays.includes(weekday)).length;
  return Math.max(1, Math.min(goal, days));
}

export type WeekDay = {
  day: Day;
  isToday: boolean;
  /** `planned`: a workout that is still to come. `free`: you had no plan. */
  state: DayResult | 'planned' | 'free';
};

/** Monday to Sunday of the week with this day in it. */
export function getWeekDays(
  { days, open }: Streak,
  schedule: Schedule,
  trained: ReadonlySet<Day>,
  today: Day,
): WeekDay[] {
  return Array.from({ length: 7 }, (_, index) => {
    const day = addDays(mondayOf(today), index);
    // On a catch-up day there is a workout to do, although the plan says rest.
    const rests = isRestDay(schedule, day) && open?.catchUp !== day;
    const expected = !restDaysOn(schedule, day) ? 'free' : rests ? 'rest' : 'planned';
    return {
      day,
      isToday: day === today,
      state: trained.has(day) ? 'trained' : (days.get(day) ?? expected),
    };
  });
}

// ───────────────────────── Comeback ─────────────────────────

/** Whole days without a workout */
const COMEBACK_AFTER_DAYS = 3;

/**
 * Is it time for a shorter workout to get back in? Yes if your streak ended and you haven't trained
 * since. Also after 3 days without a workout, unless all of them were planned rest days.
 */
export function needsComeback({ days }: Streak, lastTrained: Day | null, today: Day): boolean {
  if (lastTrained === null) return false;

  const daysOff = Math.max(daysBetween(lastTrained, today) - 1, 0);
  const results = Array.from({ length: daysOff }, (_, i) => days.get(addDays(lastTrained, i + 1)));
  if (results.includes('missed')) return true;
  return (
    daysOff >= COMEBACK_AFTER_DAYS &&
    results.some((result) => result !== undefined && !isOnPlan(result))
  );
}
