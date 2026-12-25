import { addDays, daysBetween, mondayOf, weekdayOf, type Day } from '@/lib/date';
import { MIN_WORKOUT_DAYS, toWorkoutDays } from '@/lib/week';

/**
 * Your rest days, from a day on. Every change of plan adds an entry, the oldest comes first.
 * `restDays` is null while you have no plan.
 */
export type Schedule = { from: Day; restDays: number[] | null }[];

/** You earn one for each full week on plan, and can hold this many. */
export const MAX_FREEZES = 2;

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
const isOnPlan = (result: DayResult | undefined) =>
  result === 'trained' || result === 'rest' || result === 'made up';

/**
 * Works out the streak from your whole history, day by day. Nothing is remembered in between, so
 * it can't get out of step with your workouts.
 *
 * - Each day on plan adds one: a workout on a workout day, or rest on a rest day.
 * - A streak starts with a workout. Resting alone doesn't start one.
 * - Swap day: a missed workout stays open until your next rest day. Train then, and both count.
 * - Otherwise a freeze is used by itself. Without one, the streak ends on the day you missed.
 */
export function getStreak(schedule: Schedule, trained: ReadonlySet<Day>, today: Day): Streak {
  const days = new Map<Day, DayResult>();
  /** Every day since the current streak started */
  let run: Day[] = [];
  /** Missed workouts you can still make up for, the oldest first */
  let open: Day[] = [];
  let best = 0;
  let freezes = 0;
  const rewardedWeeks = new Set<Day>();

  const countOnPlan = (list: Day[]) => list.filter((day) => isOnPlan(days.get(day))).length;

  /** The rest day to make up for this workout has passed. */
  const closeMiss = (missed: Day) => {
    if (freezes > 0) {
      freezes -= 1;
      days.set(missed, 'frozen');
      return;
    }
    // The streak ended that day. The next workout after it may already have started a new one.
    days.set(missed, 'missed');
    const end = run.indexOf(missed);
    best = Math.max(best, countOnPlan(run.slice(0, end)));
    const after = run.slice(end + 1);
    const start = after.findIndex((day) => days.get(day) === 'trained');
    run = start < 0 ? [] : after.slice(start);
    // What you missed before that new start belongs to no streak.
    open = open.filter((day) => {
      if (run.includes(day)) return true;
      days.set(day, 'missed');
      return false;
    });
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
      if (missed) {
        days.set(missed, 'made up');
        rewardWeek(mondayOf(missed));
      }
    } else if (rests) {
      if (open.length > 0) {
        // Today you can still make up for it, so nothing is decided yet.
        if (day === today) break;
        closeMiss(open.shift()!);
      }
      days.set(day, 'rest');
      if (run.length > 0) run.push(day);
    } else if (day < today) {
      if (run.length > 0) {
        days.set(day, 'open');
        open.push(day);
        run.push(day);
      } else {
        days.set(day, 'missed');
      }
    }
    rewardWeek(mondayOf(day));
  }

  const current = countOnPlan(run);
  const catchUp = open.length > 0 ? nextRestDay(schedule, trained, today) : null;
  return {
    current,
    best: Math.max(best, current),
    freezes,
    open: catchUp ? { missed: open[0]!, catchUp } : null,
    days,
  };
}

/** The first rest day from today on. If you already trained on it, the one after that. */
function nextRestDay(schedule: Schedule, trained: ReadonlySet<Day>, today: Day): Day | null {
  for (let i = 0; i < 14; i++) {
    const day = addDays(today, i);
    if (isRestDay(schedule, day) && !trained.has(day)) return day;
  }
  return null;
}

// ───────────────────────── The week ─────────────────────────

/** Days on which you train, from Monday to Sunday. Null without a plan. */
export function goalOfWeek(schedule: Schedule, day: Day): number | null {
  // The plan that counts at the end of the week: a first plan picked on Wednesday counts at once.
  const restDays = restDaysOn(schedule, addDays(mondayOf(day), 6));
  return restDays && toWorkoutDays(restDays).length;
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

const COMEBACK_AFTER_DAYS = 3;

/**
 * Is it time for a shorter workout to get back in? Yes if your last workout was 3 or more days ago
 * and you missed one since: on some plans, 3 days off are just as planned. After a broken streak
 * both are always true.
 */
export function needsComeback({ days }: Streak, lastTrained: Day | null, today: Day): boolean {
  if (lastTrained === null || daysBetween(lastTrained, today) < COMEBACK_AFTER_DAYS) return false;

  for (let day = addDays(lastTrained, 1); day < today; day = addDays(day, 1)) {
    const result = days.get(day);
    if (result && !isOnPlan(result)) return true;
  }
  return false;
}
