import { readWeekSoFar } from '@/db/rewards';
import { readStreak, readWeekGoal } from '@/db/schedule';
import { getNextWorkout } from '@/db/workouts';
import { trimForComeback } from '@/lib/comeback';
import { toDay } from '@/lib/date';
import { getWeekDays } from '@/lib/streak';
import { nextWorkoutDay, whatToDo } from '@/lib/today';

/** What there is to do today, and how your week is going. Home and the Record sheet show this. */
export function readToday() {
  const today = toDay(new Date());
  const next = getNextWorkout();
  const { schedule, trained, lastTrained, streak } = readStreak(today);
  const todo = whatToDo({
    today,
    hasPlan: next !== null,
    schedule,
    trained,
    lastTrained,
    streak,
  });
  const planned = next?.day.exercises ?? [];

  return {
    today,
    todo,
    /** Your plan, and the day of it that comes next */
    next,
    /** The exercises to do: all of that day, or fewer for a Comeback */
    exercises: todo === 'comeback' ? trimForComeback(planned) : planned,
    nextWorkoutDay: nextWorkoutDay({ today, schedule, streak }),
    streak,
    week: { ...readWeekGoal(today), days: getWeekDays(streak, schedule, trained, today) },
    /** To say what a workout earns before you start it */
    weekSoFar: readWeekSoFar(today),
    /** You changed your rest days, and the new ones don't count yet. */
    newRestDaysFrom: schedule.findLast(({ from }) => from > today)?.from ?? null,
  };
}

export type Today = ReturnType<typeof readToday>;
