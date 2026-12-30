import { asc, eq, gte, isNotNull } from 'drizzle-orm';

import { db, type Transaction } from '@/db/client';
import { countDays, getFirstDay } from '@/db/history';
import { plans, restSchedule, workouts } from '@/db/schema';
import { getUser, updateUser } from '@/db/user';
import { addDays, mondayOf, toDay, type Day } from '@/lib/date';
import {
  getStreak,
  goalOfFirstWeek,
  goalOfWeek,
  restDaysOn,
  type Schedule,
  type Streak,
} from '@/lib/streak';

function getSchedule(tx: Transaction | typeof db): Schedule {
  return tx.select().from(restSchedule).orderBy(asc(restSchedule.from)).all();
}

/** Every day with a finished workout, the oldest first */
function getTrainedDays(tx: Transaction | typeof db): Set<Day> {
  const rows = tx
    .selectDistinct({ day: workouts.date })
    .from(workouts)
    .where(isNotNull(workouts.endedAt))
    .orderBy(asc(workouts.date))
    .all();
  return new Set(rows.map(({ day }) => day));
}

/** The last answer, and everything it depends on. Counting through years of days takes a moment. */
let known: { from: string; streak: Streak } | null = null;

/** The streak, and what it was worked out from */
export function readStreak(today: Day) {
  const schedule = getSchedule(db);
  const trained = getTrainedDays(db);
  const from = JSON.stringify([today, schedule, [...trained]]);
  if (known?.from !== from) known = { from, streak: getStreak(schedule, trained, today) };
  return { schedule, trained, lastTrained: [...trained].at(-1) ?? null, streak: known.streak };
}

/** Without a plan, and without a goal of your own */
export const DEFAULT_WEEKLY_GOAL = 3;

/** The workout days of your plan in the week of this day. Null without a plan. */
export const getPlanGoal = (day: Day): number | null => goalOfWeek(getSchedule(db), day);

/** Your own number, or else the workout days of your plan. What a workout is worth depends on it. */
export function getWeeklyGoal(day: Day): number {
  const { weeklyGoal, goalWeek, goalOfWeek: kept } = getUser();
  if (kept !== null && goalWeek === mondayOf(day)) return kept;
  return weeklyGoal ?? getPlanGoal(day) ?? DEFAULT_WEEKLY_GOAL;
}

/** Workouts to do in the week of this day. Less than your goal if you only started that week. */
export function getWeekTarget(day: Day): number {
  const goal = getWeeklyGoal(day);
  const firstDay = getFirstDay() ?? toDay(new Date());
  return mondayOf(firstDay) === mondayOf(day)
    ? goalOfFirstWeek(getSchedule(db), firstDay, goal)
    : goal;
}

/**
 * Call this before your goal or your plan changes: the new goal starts next Monday. Otherwise you
 * could make the week easier on Friday. On a Monday before your workout it still counts at once.
 */
export function keepGoalOfWeek(today = toDay(new Date())) {
  const monday = mondayOf(today);
  if (getUser().goalWeek === monday) return;
  const trained = getTrainedDays(db);
  if (trained.size === 0 || (today === monday && !trained.has(today))) return;
  updateUser({ goalWeek: monday, goalOfWeek: getWeeklyGoal(today) });
}

export type WeekGoal = { done: number; goal: number };

/** From Monday to Sunday, one workout a day. Also without a plan. */
export function readWeekGoal(today: Day): WeekGoal {
  const monday = mondayOf(today);
  return { done: countDays(monday, addDays(monday, 6)), goal: getWeekTarget(today) };
}

const isSame = (a: number[] | null, b: number[] | null) =>
  a === null || b === null ? a === b : [...a].sort().join() === [...b].sort().join();

/**
 * Notes the rest days of your current plan if they changed. During a streak they count from next
 * Monday, so switching plans can't save or break a week that is under way. Without a streak, or
 * while no plan counts, they count from today.
 */
export function updateSchedule(tx: Transaction, today = toDay(new Date())) {
  const plan = tx
    .select({ restDays: plans.restDays })
    .from(plans)
    .where(eq(plans.isCurrent, true))
    .get();
  const restDays = plan?.restDays ?? null;

  const before = getSchedule(tx);
  if (isSame(before.at(-1)?.restDays ?? null, restDays)) return;
  keepGoalOfWeek(today);

  const { current } = getStreak(before, getTrainedDays(tx), today);
  const weekUnderWay = current > 0 && restDaysOn(before, today) !== null;
  const from = weekUnderWay ? addDays(mondayOf(today), 7) : today;

  // Changed your mind before Monday? Then only the last choice counts.
  tx.delete(restSchedule).where(gte(restSchedule.from, from)).run();
  const running = before.findLast((entry) => entry.from < from);
  if (isSame(running?.restDays ?? null, restDays)) return;
  tx.insert(restSchedule).values({ from, restDays }).run();
}
