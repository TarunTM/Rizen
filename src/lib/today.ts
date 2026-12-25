import { addDays, type Day } from '@/lib/date';
import {
  isRestDay,
  needsComeback,
  restDaysOn,
  type Schedule,
  type Streak,
} from '@/lib/streak';

type Situation = {
  today: Day;
  hasPlan: boolean;
  schedule: Schedule;
  /** Every day with a finished workout */
  trained: ReadonlySet<Day>;
  lastTrained: Day | null;
  streak: Streak;
};

/** The one thing Home puts first. */
export type Todo =
  | 'no plan'
  /** You already trained today. */
  | 'done'
  /** A shorter workout, because you missed some */
  | 'comeback'
  | 'workout'
  /** A rest day, but you can still make up for a workout you missed. */
  | 'catch up'
  | 'rest';

export function whatToDo(situation: Situation): Todo {
  const { today, hasPlan, schedule, trained, lastTrained, streak } = situation;
  if (trained.has(today)) return 'done';
  if (!hasPlan) return 'no plan';
  if (needsComeback(streak, lastTrained, today)) return 'comeback';
  if (!isRestDay(schedule, today)) return 'workout';
  return streak.open?.catchUp === today ? 'catch up' : 'rest';
}

/** The first day after today with something to do. Null without a plan. */
export function nextWorkoutDay({
  today,
  schedule,
  streak,
}: Pick<Situation, 'today' | 'schedule' | 'streak'>): Day | null {
  // Every plan has a workout at least once a week. The second week is for a plan that starts later.
  for (let i = 1; i <= 14; i++) {
    const day = addDays(today, i);
    if (!restDaysOn(schedule, day)) continue;
    if (!isRestDay(schedule, day) || streak.open?.catchUp === day) return day;
  }
  return null;
}

export function greeting(now: Date): string {
  const hour = now.getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  return hour >= 12 && hour < 18 ? 'Good afternoon' : 'Good evening';
}
