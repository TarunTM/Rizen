import { sql } from 'drizzle-orm';

import { db } from '@/db/client';
import { saveDay } from '@/db/daily';
import { duplicatePlan, getPlan, setCurrentPlan } from '@/db/plans';
import { updateRewards } from '@/db/rewards';
import {
  dailyLog,
  plans,
  restSchedule,
  userBadges,
  workouts,
  type Exercise,
} from '@/db/schema';
import { updateUser } from '@/db/user';
import { finishWorkout, newId, reviewWorkout } from '@/db/workouts';
import { addDays, startOfDay, toDay, weekdayOf } from '@/lib/date';

const PLAN = 'starter-push-pull-legs';
const DAYS = 56;
/** Days ago without a workout: a week off, so there is a Comeback, and one day a freeze saved */
const MISSED = new Set([42, 41, 40, 39, 38, 37, 36, 9]);

/** Where each exercise starts, in kg. Bodyweight ones have none. */
const START_KG: Record<string, number> = {
  'barbell-bench-press': 60,
  'overhead-press': 35,
  'incline-dumbbell-press': 20,
  'dumbbell-lateral-raise': 8,
  'triceps-pushdown': 25,
  'barbell-row': 55,
  'lat-pulldown': 50,
  'seated-cable-row': 45,
  'face-pull': 20,
  'barbell-curl': 25,
  'barbell-back-squat': 80,
  'romanian-deadlift': 70,
  'leg-press': 120,
  'lying-leg-curl': 35,
  'standing-calf-raise': 60,
  'incline-barbell-bench-press': 50,
  'dumbbell-shoulder-press': 18,
  'cable-fly': 15,
  'skull-crusher': 22.5,
  'one-arm-dumbbell-row': 26,
  'close-grip-lat-pulldown': 50,
  'reverse-pec-deck': 30,
  'hammer-curl': 12,
  'bulgarian-split-squat': 16,
  'leg-extension': 45,
  'seated-leg-curl': 40,
  'seated-calf-raise': 40,
};

const NOTES = [
  'Felt strong today. Bench moved fast.',
  'Slept badly, still showed up.',
  'Last set was hard. Same weight next time.',
];

/** Looks random, but is the same every time: 0 up to 1 */
const noise = (seed: number) => {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
};

function weightOf({ id, equipment }: Exercise, week: number): number | null {
  if (equipment === 'bodyweight') return null;
  const start = START_KG[id] ?? 20;
  const step = start < 20 ? 1 : 2.5;
  return Math.round((start * (1 + 0.025 * week)) / step) * step;
}

/** Fills an empty database through the same functions the app itself saves with. */
export function fillDemo() {
  const today = toDay(new Date());
  // Start clean, also if the app was closed halfway through last time.
  db.delete(workouts).run();
  db.delete(dailyLog).run();
  db.delete(userBadges).run();
  db.delete(plans).where(sql`${plans.source} <> 'starter'`).run();

  updateUser({
    name: 'Garvit Sharma',
    goal: 'hypertrophy',
    experience: 'inconsistent',
    goalWeek: null,
    goalOfWeek: null,
  });
  setCurrentPlan(PLAN);
  const plan = getPlan(PLAN)!;
  // You follow it since the first workout, not since today.
  db.delete(restSchedule).run();
  db.insert(restSchedule)
    .values({ from: addDays(today, -DAYS), restDays: plan.restDays })
    .run();

  let done = 0;
  for (let ago = DAYS; ago >= 1; ago--) {
    const date = addDays(today, -ago);
    if (MISSED.has(ago) || plan.restDays.includes(weekdayOf(date))) continue;

    const day = plan.days[done % plan.days.length]!;
    const startedAt = startOfDay(date);
    startedAt.setHours(18, Math.floor(noise(ago) * 40));
    let time = startedAt.getTime() + 3 * 60_000;

    const id = newId();
    finishWorkout(
      {
        id,
        planDayId: day.id,
        name: day.name,
        startedAt: startedAt.getTime(),
        date,
        isComeback: MISSED.has(ago + 1) && MISSED.has(ago + 2),
        rest: null,
        exercises: day.exercises.map(({ exercise, restSec, sets }, position) => ({
          exercise,
          restSec,
          lastTime: [],
          sets: sets.map(({ reps }, index) => {
            time += (restSec + 45) * 1000;
            // Some days are better than others, and the last set is the hardest.
            const good = noise(ago * 31 + position) > 0.75 ? 1 : 0;
            const tired = index === sets.length - 1 && noise(ago * 17 + position) > 0.4 ? 1 : 0;
            return {
              id: newId(),
              weight: weightOf(exercise, Math.floor(done / plan.days.length)),
              reps: reps + good - tired,
              doneAt: time,
            };
          }),
        })),
      },
      time + 60_000,
    );
    reviewWorkout(id, {
      rating: 3 + Math.floor(noise(ago * 7) * 3),
      notes: ago <= NOTES.length ? NOTES[ago - 1] : null,
    });
    // One by one, so every badge gets the date you earned it.
    updateRewards();
    done++;
  }

  for (let ago = 40; ago >= 0; ago--) {
    const day = addDays(today, -ago);
    // Nobody steps on the scale every day.
    if (ago === 0 || noise(ago * 3) > 0.25) {
      const weight = 70.2 + ago * 0.05 + (noise(ago * 5) - 0.5) * 1.4;
      saveDay(day, { weight: Math.round(weight * 10) / 10 });
    }
    saveDay(day, { steps: ago === 0 ? 6240 : 4200 + Math.floor(noise(ago * 11) * 6800) });
  }

  // Something in "Created by you" as well
  duplicatePlan(getPlan('starter-upper-lower')!);
}
