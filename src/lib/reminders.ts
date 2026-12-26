import { addDays, daysBetween, toDate, toDay, weekdayOf, type Day } from '@/lib/date';
import {
  getStreak,
  isOnPlan,
  isRestDay,
  restDaysOn,
  type Schedule,
  type Streak,
} from '@/lib/streak';
import { whatToDo } from '@/lib/today';
import { WEEKDAYS } from '@/lib/week';

/** "18:30" */
export type ClockTime = string;

type Situation = {
  now: Date;
  schedule: Schedule;
  /** Every day with a finished workout */
  trained: ReadonlySet<Day>;
  lastTrained: Day | null;
  /**
   * The next workout of your plan, and how long it takes: all of it, or only the main part. 0
   * minutes if it has no exercises yet.
   */
  next: { name: string; minutes: number; shortMinutes: number } | null;
  /** A workout is running right now. */
  training: boolean;
  /** When to remind you on workout days. Null: never. */
  reminderTime: ClockTime | null;
  /** Whether to write after a missed workout */
  nudges: boolean;
};

export type Reminder = { day: Day; at: Date; title: string; body: string };

/** If you don't open the app for this long, it goes quiet. Nobody likes to be nagged. */
const DAYS_AHEAD = 14;
/** Between two messages about missed workouts */
const DAYS_BETWEEN_NUDGES = 3;
/** For a message after a missed workout, if you didn't choose a time */
const NUDGE_TIME: ClockTime = '10:00';
const READY = 'Ready when you are.';

/**
 * What the phone should tell you in the next days if you do nothing. As soon as you use the app,
 * this is worked out again. At most one a day: a reminder on a workout day, or else a nudge on the
 * day after a missed workout.
 */
export function planReminders(situation: Situation): Reminder[] {
  const { now, schedule, trained, lastTrained, next, training, reminderTime, nudges } = situation;
  if (!next) return [];

  const today = toDay(now);
  const reminders: Reminder[] = [];
  let lastNudge: Day | null = null;

  // Starts in the past, to know which nudges you already got.
  for (let i = -DAYS_AHEAD; i < DAYS_AHEAD; i++) {
    const day = addDays(today, i);
    if (lastTrained !== null && day <= lastTrained) continue;

    const streak = getStreak(schedule, trained, day);
    const yesterday = streak.days.get(addDays(day, -1));
    const missedYesterday = yesterday !== undefined && !isOnPlan(yesterday);

    const reminds =
      reminderTime !== null && restDaysOn(schedule, day) !== null && !isRestDay(schedule, day);
    const nudgeIsDue = lastNudge === null || daysBetween(lastNudge, day) >= DAYS_BETWEEN_NUDGES;
    const nudgesNow = !reminds && nudges && missedYesterday && nudgeIsDue;
    if (nudgesNow) lastNudge = day;
    if (!reminds && !nudgesNow) continue;

    const at = momentOf(day, reminderTime ?? NUDGE_TIME);
    if (at <= now || (day === today && training)) continue;
    const todo = whatToDo({ today: day, hasPlan: true, schedule, trained, lastTrained, streak });
    const message =
      todo === 'comeback'
        ? {
            title: 'Let’s get back in',
            body:
              next.shortMinutes > 0
                ? `A ${next.shortMinutes}-min version of ${next.name} is waiting for you.`
                : `${next.name} is waiting for you.`,
          }
        : reminds
          ? {
              title: `${next.name} today`,
              body: next.minutes > 0 ? `About ${next.minutes} min. ${READY}` : READY,
            }
          : describeNudge(next, streak, day, lastTrained === null);
    reminders.push({ day, at, ...message });
  }
  return reminders;
}

/** The day after a missed workout. It says what you can still do, never what you didn't. */
function describeNudge(
  { name, minutes }: { name: string; minutes: number },
  { open }: Streak,
  day: Day,
  isFirst: boolean,
) {
  if (isFirst) {
    return {
      title: 'Your first workout is ready',
      body: `${minutes > 0 ? `${name}, about ${minutes} min` : name}. Start whenever you like.`,
    };
  }
  if (open?.catchUp === day) {
    return {
      title: `${WEEKDAYS[weekdayOf(open.missed)]} can still count`,
      body: `Do ${name} today and your streak goes on.`,
    };
  }
  return { title: `${name} is ready for you`, body: 'Pick up right where you left off.' };
}

function momentOf(day: Day, time: ClockTime): Date {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  const date = toDate(day);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

// ───────────────────────── Choosing a time ─────────────────────────

export const SUGGESTED_TIMES: ClockTime[] = ['07:00', '12:00', '18:00'];
const STEP_MINUTES = 15;
const MINUTES_PER_DAY = 24 * 60;

/** A quarter of an hour earlier (-1) or later (1). After 23:45 comes midnight. */
export function stepTime(time: ClockTime, step: -1 | 1): ClockTime {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  const total = hours * 60 + minutes + step * STEP_MINUTES + MINUTES_PER_DAY;
  const inDay = total % MINUTES_PER_DAY;
  const twoDigits = (value: number) => String(value).padStart(2, '0');
  return `${twoDigits(Math.floor(inDay / 60))}:${twoDigits(inDay % 60)}`;
}

/** "18:30" as a moment, to write it like every other time: "6:30 PM" */
export function toMoment(time: ClockTime): Date {
  return momentOf(toDay(new Date()), time);
}
