/**
 * The local database. It is the source of truth: the app works fully offline.
 * After changing this file, run: npm run db:generate -- --name what_changed
 *
 * Weights and volumes are always stored in kg. Screens convert them if the user prefers lb.
 */
import { relations, sql } from 'drizzle-orm';
import { index, integer, real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

// Not '@/lib/…': the tool that writes the migrations doesn't know our short paths.
import type { BadgeId } from '../lib/badges';
import { MUSCLES } from '../lib/muscles';
import type { XpPart } from '../lib/xp';

/** Random text ids, not 1, 2, 3: rows made offline on two phones can sync later without clashing. */
const id = () =>
  text('id')
    .primaryKey()
    .default(sql`(lower(hex(randomblob(16))))`);

export const GOALS = ['strength', 'hypertrophy', 'endurance', 'general'] as const;
export type Goal = (typeof GOALS)[number];

export const EXPERIENCES = ['beginner', 'inconsistent', 'regular'] as const;
export type Experience = (typeof EXPERIENCES)[number];

export const EQUIPMENT = [
  'barbell',
  'dumbbell',
  'cable',
  'machine',
  'smith machine',
  'bodyweight',
  'kettlebell',
  'band',
  'other',
] as const;
export type Equipment = (typeof EQUIPMENT)[number];

/** Holds a single row: you. */
export const users = sqliteTable('users', {
  id: id(),
  name: text('name'),
  /** What you train for, and how often you did so far. From the first questions, empty if skipped. */
  goal: text('goal', { enum: GOALS }),
  experience: text('experience', { enum: EXPERIENCES }),
  /** Workouts per week, if you chose a goal of your own. Empty: the workout days of your plan. */
  weeklyGoal: integer('weekly_goal'),
  /**
   * If you change your goal or your plan in the middle of a week, that week keeps the goal it had:
   * the Monday it started, and the goal.
   */
  goalWeek: text('goal_week'),
  goalOfWeek: integer('goal_of_week'),
  units: text('units', { enum: ['kg', 'lb'] })
    .notNull()
    .default('kg'),
  /** Steps you want to take in a day */
  stepGoal: integer('step_goal').notNull().default(8000),
  /** "18:30": when to remind you on workout days. Empty: never. */
  reminderTime: text('reminder_time'),
  /** One message on the day after a missed workout */
  nudges: integer('nudges', { mode: 'boolean' }).notNull().default(true),
  /** Your animal on the leaderboard, see lib/characters.ts. Empty: we picked one for you. */
  character: text('character'),
  /** Once you created or joined a group, also after you left it. For the badge. */
  hadGroup: integer('had_group', { mode: 'boolean' }).notNull().default(false),
  /** You answered the questions for new people, or skipped them. */
  onboarded: integer('onboarded', { mode: 'boolean' }).notNull().default(false),
  /** The account your workouts were sent to. With another one, everything is sent again. */
  accountId: text('account_id'),
});

export type User = typeof users.$inferSelect;

/** What you note once a day, next to your workouts. One row for each day with something in it. */
export const dailyLog = sqliteTable('daily_log', {
  /** "2026-12-31", your own calendar day */
  day: text('day').primaryKey(),
  /** Your bodyweight in kg */
  weight: real('weight'),
  /** Typed by you */
  steps: integer('steps'),
  /** Counted by your phone or watch, from Health Connect */
  stepsCounted: integer('steps_counted'),
});

export const exercises = sqliteTable('exercises', {
  /** Readable and permanent, for example "barbell-bench-press". Plans and history point to it. */
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  muscle: text('muscle', { enum: MUSCLES }).notNull(),
  equipment: text('equipment', { enum: EQUIPMENT }).notNull(),
  /** Name of the drawing in assets/exercises. Empty if there is none. */
  image: text('image'),
  cues: text('cues', { mode: 'json' })
    .$type<string[]>()
    .notNull()
    .default(sql`'[]'`),
  /** Order in lists. The most common exercises come first. */
  position: integer('position').notNull().default(0),
});

export type Exercise = typeof exercises.$inferSelect;

export const plans = sqliteTable(
  'plans',
  {
    id: id(),
    name: text('name').notNull(),
    goal: text('goal', { enum: GOALS }).notNull(),
    daysPerWeek: integer('days_per_week').notNull(),
    /** Fixed weekdays, 0 = Monday to 6 = Sunday. JavaScript's own getDay() starts on Sunday. */
    restDays: text('rest_days', { mode: 'json' })
      .$type<number[]>()
      .notNull()
      .default(sql`'[]'`),
    isCurrent: integer('is_current', { mode: 'boolean' }).notNull().default(false),
    source: text('source', { enum: ['user', 'starter', 'saved'] })
      .notNull()
      .default('user'),
  },
  (table) => [
    // Only one plan can be the current one.
    uniqueIndex('plans_one_current')
      .on(table.isCurrent)
      .where(sql`${table.isCurrent} = 1`),
  ],
);

/**
 * Which weekdays were rest days, from a day on. A new row for every change, so the streak of last
 * month still follows the plan you had then. See lib/streak.ts.
 */
export const restSchedule = sqliteTable('rest_schedule', {
  /** "2026-12-28" */
  from: text('from_day').primaryKey(),
  /** 0 = Monday to 6 = Sunday. Empty: no plan. */
  restDays: text('rest_days', { mode: 'json' }).$type<number[]>(),
});

export const planDays = sqliteTable(
  'plan_days',
  {
    id: id(),
    planId: text('plan_id')
      .notNull()
      .references(() => plans.id, { onDelete: 'cascade' }),
    /** Order in the plan, starting at 0. "Day 4 of 6" is index 3. */
    dayIndex: integer('day_index').notNull(),
    /** For example "Push Day" */
    name: text('name').notNull(),
  },
  (table) => [uniqueIndex('plan_days_plan_id_day_index').on(table.planId, table.dayIndex)],
);

export const planExercises = sqliteTable(
  'plan_exercises',
  {
    id: id(),
    planDayId: text('plan_day_id')
      .notNull()
      .references(() => planDays.id, { onDelete: 'cascade' }),
    exerciseId: text('exercise_id')
      .notNull()
      .references(() => exercises.id),
    /** Order within the day, starting at 0 */
    position: integer('position').notNull(),
    restSec: integer('rest_sec').notNull().default(90),
  },
  (table) => [index('plan_exercises_plan_day_id').on(table.planDayId)],
);

/** One row for each set, so every set can have its own reps and weight. */
export const planSets = sqliteTable(
  'plan_sets',
  {
    id: id(),
    planExerciseId: text('plan_exercise_id')
      .notNull()
      .references(() => planExercises.id, { onDelete: 'cascade' }),
    /** Number shown on the row, starting at 1 */
    setNo: integer('set_no').notNull(),
    reps: integer('reps').notNull(),
    /** Empty until the user picks one. Stays empty for bodyweight without extra weight. */
    weight: real('weight'),
  },
  (table) => [
    uniqueIndex('plan_sets_plan_exercise_id_set_no').on(table.planExerciseId, table.setNo),
  ],
);

// These let us load a plan with its days, exercises and sets in one go: db.query.plans…
export const plansRelations = relations(plans, ({ many }) => ({ days: many(planDays) }));

export const planDaysRelations = relations(planDays, ({ one, many }) => ({
  plan: one(plans, { fields: [planDays.planId], references: [plans.id] }),
  exercises: many(planExercises),
}));

export const planExercisesRelations = relations(planExercises, ({ one, many }) => ({
  day: one(planDays, { fields: [planExercises.planDayId], references: [planDays.id] }),
  exercise: one(exercises, { fields: [planExercises.exerciseId], references: [exercises.id] }),
  sets: many(planSets),
}));

export const planSetsRelations = relations(planSets, ({ one }) => ({
  planExercise: one(planExercises, {
    fields: [planSets.planExerciseId],
    references: [planExercises.id],
  }),
}));

export const workouts = sqliteTable(
  'workouts',
  {
    id: id(),
    /** Empty for a workout without a plan, or if the plan was deleted later. History stays. */
    planDayId: text('plan_day_id').references(() => planDays.id, { onDelete: 'set null' }),
    /** Copied from the plan day at the start, so history keeps its title if the plan changes. */
    name: text('name').notNull(),
    /**
     * The user's own calendar day at the start, "2026-12-31". Saved next to the time, so flying to
     * another time zone can't move an old workout to the day before.
     */
    date: text('date').notNull().default(''),
    startedAt: integer('started_at', { mode: 'timestamp_ms' }).notNull(),
    /** Empty while the workout is in progress. This is how we find it after the app was killed. */
    endedAt: integer('ended_at', { mode: 'timestamp_ms' }),
    // The rest timer, only while it runs. Two moments instead of a countdown: it stays right while
    // the app is closed.
    restStartedAt: integer('rest_started_at', { mode: 'timestamp_ms' }),
    restEndsAt: integer('rest_ends_at', { mode: 'timestamp_ms' }),
    volume: real('volume').notNull().default(0),
    /** All of `xpParts` together */
    xp: integer('xp').notNull().default(0),
    /** What you got XP for. Empty: not worked out yet. See rewards.ts. */
    xpParts: text('xp_parts', { mode: 'json' }).$type<XpPart[]>(),
    isComeback: integer('is_comeback', { mode: 'boolean' }).notNull().default(false),
    rating: integer('rating'),
    notes: text('notes'),
    /** The last change since it is finished. Your account has that version if `sentAt` is the same. */
    changedAt: integer('changed_at').notNull().default(0),
    sentAt: integer('sent_at'),
  },
  (table) => [
    index('workouts_started_at').on(table.startedAt),
    index('workouts_date').on(table.date),
    index('workouts_plan_day_id').on(table.planDayId),
  ],
);

export const sets = sqliteTable(
  'sets',
  {
    id: id(),
    workoutId: text('workout_id')
      .notNull()
      .references(() => workouts.id, { onDelete: 'cascade' }),
    exerciseId: text('exercise_id')
      .notNull()
      .references(() => exercises.id),
    /** Order of the exercise within the workout, starting at 0 */
    position: integer('position').notNull(),
    /** Number shown on the set row, starting at 1 */
    setNo: integer('set_no').notNull(),
    // Empty while the user is still filling in the row. Every change is saved, finished or not.
    weight: real('weight'),
    reps: integer('reps'),
    done: integer('done', { mode: 'boolean' }).notNull().default(false),
    /** When it was ticked */
    doneAt: integer('done_at', { mode: 'timestamp_ms' }),
    /** Rest after this set. The same for all sets of an exercise. */
    restSec: integer('rest_sec').notNull().default(90),
    isPr: integer('is_pr', { mode: 'boolean' }).notNull().default(false),
  },
  (table) => [
    index('sets_workout_id').on(table.workoutId),
    index('sets_exercise_id').on(table.exerciseId),
  ],
);

export const workoutsRelations = relations(workouts, ({ many }) => ({ sets: many(sets) }));

export const setsRelations = relations(sets, ({ one }) => ({
  workout: one(workouts, { fields: [sets.workoutId], references: [workouts.id] }),
  exercise: one(exercises, { fields: [sets.exerciseId], references: [exercises.id] }),
}));

/**
 * Holds a single row, with id 1. Not used yet: the app works out the streak from your history.
 * Phase 6 sends it to your group.
 */
export const streakState = sqliteTable('streak_state', {
  id: integer('id').primaryKey().default(1),
  current: integer('current').notNull().default(0),
  best: integer('best').notNull().default(0),
  freezes: integer('freezes').notNull().default(0),
  /** The user's local date as "2026-12-31", not a time, so changing time zone can't shift the day. */
  lastEvaluatedDate: text('last_evaluated_date'),
});

/** One row for each badge you earned. Their names and rules are in lib/badges.ts. */
export const userBadges = sqliteTable('user_badges', {
  badgeId: text('badge_id').$type<BadgeId>().primaryKey(),
  unlockedAt: integer('unlocked_at', { mode: 'timestamp_ms' }).notNull(),
});
