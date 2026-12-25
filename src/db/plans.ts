import type { Transaction } from '@/db/client';
import { planExercises, planSets } from '@/db/schema';

type DayExercise = {
  exerciseId: string;
  restSec: number;
  /** At least one */
  sets: { reps: number; weight: number | null }[];
};

/** Writes the exercises of one plan day with their sets, in the given order. */
export function insertDayExercises(tx: Transaction, planDayId: string, exercises: DayExercise[]) {
  exercises.forEach(({ exerciseId, restSec, sets }, position) => {
    const { id: planExerciseId } = tx
      .insert(planExercises)
      .values({ planDayId, exerciseId, position, restSec })
      .returning({ id: planExercises.id })
      .get();

    tx.insert(planSets)
      .values(
        sets.map(({ reps, weight }, index) => ({
          planExerciseId,
          setNo: index + 1,
          reps,
          weight,
        })),
      )
      .run();
  });
}
