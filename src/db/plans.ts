import { and, asc, desc, eq, isNotNull, notInArray, or, sql } from 'drizzle-orm';

import { db, type Transaction } from '@/db/client';
import { updateSchedule } from '@/db/schedule';
import { planDays, planExercises, plans, planSets, workouts } from '@/db/schema';
import {
  countWorkoutDays,
  dayName,
  toCopy,
  usedDays,
  type DraftSet,
  type PlanDraft,
} from '@/lib/planDraft';

// ───────────────────────── Reading ─────────────────────────

/** All plans with the names of their days, oldest first. */
export function getPlans() {
  return db.query.plans
    .findMany({
      with: { days: { orderBy: asc(planDays.dayIndex) } },
      // SQLite numbers rows in the order they were added.
      orderBy: sql`rowid`,
    })
    .sync();
}

export type PlanSummary = ReturnType<typeof getPlans>[number];

/** One plan with everything in it. */
export function getPlan(id: string) {
  return db.query.plans
    .findFirst({
      where: eq(plans.id, id),
      with: {
        days: {
          orderBy: asc(planDays.dayIndex),
          with: {
            exercises: {
              orderBy: asc(planExercises.position),
              with: { exercise: true, sets: { orderBy: asc(planSets.setNo) } },
            },
          },
        },
      },
    })
    .sync();
}

export type FullPlan = NonNullable<ReturnType<typeof getPlan>>;

/** False for somebody new. A starter plan only counts if you follow it. */
export function hasPlanOrWorkouts(): boolean {
  const plan = db
    .select({ id: plans.id })
    .from(plans)
    .where(or(eq(plans.isCurrent, true), eq(plans.source, 'user')))
    .limit(1)
    .get();
  return plan !== undefined || db.select({ id: workouts.id }).from(workouts).limit(1).get() !== undefined;
}

/** The day of this plan you finished last. Null if you haven't started it. */
export function getLastDoneDay(planId: string): number | null {
  const last = db
    .select({ dayIndex: planDays.dayIndex })
    .from(workouts)
    .innerJoin(planDays, eq(workouts.planDayId, planDays.id))
    .where(and(eq(planDays.planId, planId), isNotNull(workouts.endedAt)))
    .orderBy(desc(workouts.endedAt))
    .limit(1)
    .get();
  return last?.dayIndex ?? null;
}

// ───────────────────────── Writing ─────────────────────────

/**
 * Saves a draft as a new plan (`originalId` is null) or as changes to an existing one.
 * Returns the id of the saved plan.
 */
export function savePlan(draft: PlanDraft, originalId: string | null): string {
  return db.transaction((tx) => {
    const original =
      originalId === null
        ? undefined
        : tx.select().from(plans).where(eq(plans.id, originalId)).get();

    if (original?.source === 'user') {
      tx.update(plans).set(planValues(draft)).where(eq(plans.id, original.id)).run();
      writeDays(tx, original.id, daysToSave(draft));
      updateSchedule(tx);
      return original.id;
    }

    // A new plan. Also when you edit a starter plan: that one stays as it is, and you get your own.
    const id = insertPlan(tx, draft);
    const current = tx.select().from(plans).where(eq(plans.isCurrent, true)).get();
    const followed = current !== undefined && current.id === original?.id;
    // Your own version of the plan you follow goes on where you were.
    if (followed) moveWorkouts(tx, current.id, id);
    // The first plan you make is also the one you want to follow.
    if (followed || !current) makeCurrent(tx, id);
    return id;
  });
}

/** Adds a copy to "Created by you" and returns its id. */
export function duplicatePlan(plan: FullPlan): string {
  return db.transaction((tx) => insertPlan(tx, toCopy(plan, `${plan.name} copy`)));
}

export function setCurrentPlan(id: string) {
  db.transaction((tx) => makeCurrent(tx, id));
}

/** Days, exercises and sets of the plan go with it. Workouts you did stay in your history. */
export function deletePlan(id: string) {
  db.transaction((tx) => {
    tx.delete(plans).where(eq(plans.id, id)).run();
    updateSchedule(tx);
  });
}

function planValues(draft: PlanDraft) {
  return {
    name: draft.name.trim(),
    goal: draft.goal,
    restDays: draft.restDays,
    daysPerWeek: countWorkoutDays(draft),
  };
}

function daysToSave(draft: PlanDraft): DayToSave[] {
  return usedDays(draft).map((day, index) => ({
    id: day.id,
    name: dayName(day, index),
    exercises: day.exercises.map(({ exercise, restSec, sets }) => ({
      exerciseId: exercise.id,
      restSec,
      sets,
    })),
  }));
}

function insertPlan(tx: Transaction, draft: PlanDraft): string {
  const { id } = tx.insert(plans).values(planValues(draft)).returning({ id: plans.id }).get();
  writeDays(tx, id, daysToSave(draft));
  return id;
}

/**
 * Links the workouts you did with one plan to the same days of the other. That is how the app knows
 * which day comes next, and what you did last time.
 */
function moveWorkouts(tx: Transaction, fromPlanId: string, toPlanId: string) {
  const daysOf = (planId: string) =>
    tx.select().from(planDays).where(eq(planDays.planId, planId)).all();

  const from = daysOf(fromPlanId);
  for (const { id, dayIndex } of daysOf(toPlanId)) {
    const old = from.find((day) => day.dayIndex === dayIndex);
    if (!old) continue;
    tx.update(workouts)
      // Your account has to know the new day too.
      .set({ planDayId: id, changedAt: Date.now() })
      .where(eq(workouts.planDayId, old.id))
      .run();
  }
}

/** The old one has to stop first: the database allows only one current plan. */
function makeCurrent(tx: Transaction, id: string) {
  tx.update(plans).set({ isCurrent: false }).where(eq(plans.isCurrent, true)).run();
  tx.update(plans).set({ isCurrent: true }).where(eq(plans.id, id)).run();
  updateSchedule(tx);
}

type DayToSave = {
  /** Empty for a new day */
  id: string | null;
  name: string;
  exercises: { exerciseId: string; restSec: number; sets: DraftSet[] }[];
};

/**
 * Makes the days of a plan equal to this list. Days that already exist keep their row, because
 * workouts you did point to it.
 */
export function writeDays(tx: Transaction, planId: string, days: DayToSave[]) {
  const keep = days.map((day) => day.id).filter((id) => id !== null);
  tx.delete(planDays)
    .where(and(eq(planDays.planId, planId), notInArray(planDays.id, keep)))
    .run();

  days.forEach(({ id, name, exercises }, dayIndex) => {
    const { id: planDayId } = tx
      .insert(planDays)
      .values({ id: id ?? undefined, planId, dayIndex, name })
      .onConflictDoUpdate({ target: planDays.id, set: { name } })
      .returning({ id: planDays.id })
      .get();

    // Nothing else points to these rows, so writing them again is the simplest way to save changes.
    tx.delete(planExercises).where(eq(planExercises.planDayId, planDayId)).run();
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
  });
}
