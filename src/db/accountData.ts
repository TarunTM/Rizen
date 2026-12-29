import { asc, eq, ne, sql } from 'drizzle-orm';

import { db, type Transaction } from '@/db/client';
import { getPlan, getPlans, writeDays } from '@/db/plans';
import {
  dailyLog,
  exercises,
  planDays,
  plans,
  restSchedule,
  sets,
  streakState,
  userBadges,
  users,
  workouts,
  type User,
} from '@/db/schema';
import { createUser, getUser } from '@/db/user';
import type { AccountData, Part, PlanData } from '@/lib/accountData';
import { levelOf } from '@/lib/xp';

/** SQLite takes only so many values at once. */
const ROWS_AT_ONCE = 200;

function inPieces<Row>(rows: Row[], write: (piece: Row[]) => void) {
  for (let start = 0; start < rows.length; start += ROWS_AT_ONCE) {
    write(rows.slice(start, start + ROWS_AT_ONCE));
  }
}

const getKnownExercises = (tx: Transaction) =>
  new Set(tx.select({ id: exercises.id }).from(exercises).all().map(({ id }) => id));

// ───────────────────────── Reading ─────────────────────────

const READ: { [P in Part]: () => AccountData[P] } = {
  profile: () => {
    const you = getUser();
    return {
      name: you.name,
      goal: you.goal,
      experience: you.experience,
      weeklyGoal: you.weeklyGoal,
      units: you.units,
      stepGoal: you.stepGoal,
      reminderTime: you.reminderTime,
      nudges: you.nudges,
      character: you.character,
      hadGroup: you.hadGroup,
      onboarded: you.onboarded,
    };
  },

  plans: () => {
    const all = getPlans();
    return {
      currentId: all.find(({ isCurrent }) => isCurrent)?.id ?? null,
      plans: all.filter(({ source }) => source !== 'starter').map(({ id }) => readPlan(id)),
      schedule: db.select().from(restSchedule).orderBy(asc(restSchedule.from)).all(),
    };
  },

  days: () => db.select().from(dailyLog).orderBy(asc(dailyLog.day)).all(),

  badges: () =>
    db
      .select()
      .from(userBadges)
      .orderBy(asc(userBadges.badgeId))
      .all()
      .map(({ badgeId, unlockedAt }) => ({ badgeId, unlockedAt: unlockedAt.getTime() })),
};

function readPlan(id: string): PlanData {
  const { name, goal, source, restDays, days } = getPlan(id)!;
  return {
    id,
    name,
    goal,
    source,
    restDays,
    days: days.map((day) => ({
      id: day.id,
      name: day.name,
      exercises: day.exercises.map((item) => ({
        exerciseId: item.exerciseId,
        restSec: item.restSec,
        sets: item.sets.map(({ reps, weight }) => ({ reps, weight })),
      })),
    })),
  };
}

export const readPart = <P extends Part>(part: P): AccountData[P] => READ[part]();

// ───────────────────────── Writing ─────────────────────────

const WRITE: { [P in Part]: (tx: Transaction, data: AccountData[P]) => void } = {
  profile: (tx, profile) => {
    // The server only holds what this app sent, so these are the words from schema.ts.
    tx.update(users)
      .set(profile as Partial<User>)
      .run();
  },

  plans: (tx, { currentId, plans: all, schedule }) => {
    const ids = new Set(all.map(({ id }) => id));
    for (const { id } of tx.select().from(plans).where(ne(plans.source, 'starter')).all()) {
      if (!ids.has(id)) tx.delete(plans).where(eq(plans.id, id)).run();
    }
    // The database allows only one current plan, so the old one has to stop first.
    tx.update(plans).set({ isCurrent: false }).run();
    const known = getKnownExercises(tx);
    all.forEach((plan) => writePlan(tx, plan, known));
    if (currentId) tx.update(plans).set({ isCurrent: true }).where(eq(plans.id, currentId)).run();

    tx.delete(restSchedule).run();
    inPieces(schedule, (rows) => tx.insert(restSchedule).values(rows).run());
  },

  days: (tx, days) => {
    tx.delete(dailyLog).run();
    inPieces(days, (rows) => tx.insert(dailyLog).values(rows).run());
  },

  badges: (tx, badges) => {
    tx.delete(userBadges).run();
    if (badges.length === 0) return;
    tx.insert(userBadges)
      .values(
        badges.map(({ badgeId, unlockedAt }) => ({
          badgeId: badgeId as typeof userBadges.$inferInsert.badgeId,
          unlockedAt: new Date(unlockedAt),
        })),
      )
      .run();
  },
};

function writePlan(tx: Transaction, { id, days, ...plan }: PlanData, known: Set<string>) {
  const values = { ...plan, daysPerWeek: days.length } as typeof plans.$inferInsert;
  tx.insert(plans)
    .values({ ...values, id })
    .onConflictDoUpdate({ target: plans.id, set: values })
    .run();

  // Out of the way first: two days of a plan can't have the same place, also not for a moment.
  tx.update(planDays)
    .set({ dayIndex: sql`${planDays.dayIndex} + 1000` })
    .where(eq(planDays.planId, id))
    .run();
  writeDays(
    tx,
    id,
    days.map((day) => ({
      ...day,
      // A newer version of the app may know more exercises than this one.
      exercises: day.exercises.filter(({ exerciseId }) => known.has(exerciseId)),
    })),
  );
  days.forEach((day, dayIndex) =>
    tx.update(planDays).set({ dayIndex }).where(eq(planDays.id, day.id)).run(),
  );
}

export function writePart<P extends Part>(part: P, data: AccountData[P]) {
  db.transaction((tx) => WRITE[part](tx, data));
}

// ───────────────────────── Workouts ─────────────────────────

/** A workout as the server has it. See `getWorkoutsToSend` for the other direction. */
export type WorkoutFromAccount = {
  id: string;
  plan_day_id: string | null;
  name: string;
  date: string;
  started_at: string;
  ended_at: string;
  volume: number;
  xp: number;
  xp_parts: (typeof workouts.$inferSelect)['xpParts'];
  is_comeback: boolean;
  rating: number | null;
  notes: string | null;
  sets: {
    exerciseId: string;
    position: number;
    setNo: number;
    weight: number | null;
    reps: number | null;
    isPr: boolean;
    restSec: number;
    doneAt: number | null;
  }[];
};

/** Puts workouts from your account on this phone. One you changed here and didn't send yet stays. */
export function saveFromAccount(rows: WorkoutFromAccount[]) {
  db.transaction((tx) => {
    const known = getKnownExercises(tx);
    const days = new Set(tx.select({ id: planDays.id }).from(planDays).all().map(({ id }) => id));

    for (const row of rows) {
      const mine = tx.select().from(workouts).where(eq(workouts.id, row.id)).get();
      if (mine && mine.sentAt !== mine.changedAt) continue;

      const now = Date.now();
      const values = {
        // Empty if you deleted that plan
        planDayId: row.plan_day_id && days.has(row.plan_day_id) ? row.plan_day_id : null,
        name: row.name,
        date: row.date,
        startedAt: new Date(row.started_at),
        endedAt: new Date(row.ended_at),
        volume: row.volume,
        xp: row.xp,
        xpParts: row.xp_parts,
        isComeback: row.is_comeback,
        rating: row.rating,
        notes: row.notes,
        changedAt: now,
        sentAt: now,
      };
      tx.insert(workouts)
        .values({ id: row.id, ...values })
        .onConflictDoUpdate({ target: workouts.id, set: values })
        .run();
      tx.delete(sets).where(eq(sets.workoutId, row.id)).run();
      const lifted = row.sets
        .filter(({ exerciseId }) => known.has(exerciseId))
        .map(({ doneAt, ...set }) => ({
          ...set,
          workoutId: row.id,
          done: true,
          doneAt: doneAt === null ? null : new Date(doneAt),
        }));
      inPieces(lifted, (piece) => tx.insert(sets).values(piece).run());
    }

    const { total } = tx
      .select({ total: sql<number>`coalesce(sum(${workouts.xp}), 0)` })
      .from(workouts)
      .get()!;
    tx.update(users)
      .set({ xp: total, level: levelOf(total).level })
      .run();
  });
}

// ───────────────────────── Somebody else ─────────────────────────

/** Makes this phone as new: only the exercises and the starter plans stay. */
export function removeOwnData() {
  db.transaction((tx) => {
    // Their sets, days and exercises go with them.
    tx.delete(workouts).run();
    tx.delete(plans).where(ne(plans.source, 'starter')).run();
    tx.update(plans).set({ isCurrent: false }).run();
    tx.delete(restSchedule).run();
    tx.delete(dailyLog).run();
    tx.delete(userBadges).run();
    tx.delete(streakState).run();
    tx.delete(users).run();
  });
  createUser();
}
