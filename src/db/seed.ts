import { eq, sql } from 'drizzle-orm';

import { db, type Transaction } from '@/db/client';
import { DRAWINGS } from '@/db/library/drawings';
import { EXERCISES } from '@/db/library/exercises';
import { STARTER_PLANS, type StarterPlan } from '@/db/library/starterPlans';
import { insertDayExercises } from '@/db/plans';
import { exercises, planDays, planExercises, plans } from '@/db/schema';
import { fingerprint } from '@/lib/fingerprint';

const exerciseRows = EXERCISES.map((exercise, position) => ({
  ...exercise,
  image: exercise.id in DRAWINGS ? exercise.id : null,
  position,
}));

/**
 * Copies the exercise library and the starter plans into the database, so the user's plans and
 * history can point to them. Runs at every start, but only writes when this version of the app has
 * a different library.
 */
export function seedLibrary() {
  // user_version is a number SQLite keeps in the database file for apps to use as they like.
  const saved = db.get<{ user_version: number }>(sql`PRAGMA user_version`).user_version;
  const current = fingerprint(JSON.stringify([exerciseRows, STARTER_PLANS]));
  if (saved === current) return;

  // All or nothing: if anything fails, the old library stays and the next start tries again.
  db.transaction((tx) => {
    saveExercises(tx);
    STARTER_PLANS.forEach((plan) => saveStarterPlan(tx, plan));
    tx.run(sql.raw(`PRAGMA user_version = ${current}`));
  });
}

// Both functions update rows that exist. Deleting them first would break the plans and the history
// that point to them.

function saveExercises(tx: Transaction) {
  tx.insert(exercises)
    .values(exerciseRows)
    .onConflictDoUpdate({
      target: exercises.id,
      set: {
        name: sql`excluded.name`,
        muscle: sql`excluded.muscle`,
        equipment: sql`excluded.equipment`,
        image: sql`excluded.image`,
        cues: sql`excluded.cues`,
        position: sql`excluded.position`,
      },
    })
    .run();
}

function saveStarterPlan(tx: Transaction, { id, name, goal, restDays, days }: StarterPlan) {
  const values = { name, goal, restDays, daysPerWeek: days.length, source: 'starter' as const };

  // Leaves isCurrent alone: that is the user's choice.
  tx.insert(plans)
    .values({ id, ...values })
    .onConflictDoUpdate({ target: plans.id, set: values })
    .run();

  days.forEach((day, dayIndex) => {
    const dayId = `${id}-day-${dayIndex + 1}`;
    tx.insert(planDays)
      .values({ id: dayId, planId: id, dayIndex, name: day.name })
      .onConflictDoUpdate({ target: planDays.id, set: { name: day.name } })
      .run();

    // Nobody can edit a starter plan (the app makes a copy), so writing its exercises again is safe.
    tx.delete(planExercises).where(eq(planExercises.planDayId, dayId)).run();
    insertDayExercises(
      tx,
      dayId,
      day.exercises.map(({ id: exerciseId, sets, reps, rest }) => ({
        exerciseId,
        restSec: rest,
        sets: Array.from({ length: sets }, () => ({ reps, weight: null })),
      })),
    );
  });
}
