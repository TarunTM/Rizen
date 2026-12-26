import { and, between, count, eq, gt, isNotNull, lt, lte, max, sql } from 'drizzle-orm';

import { db, type Transaction } from '@/db/client';
import { getLifetime, getWorkoutsWithoutXp, type WorkoutSummary } from '@/db/history';
import { getWeeklyGoal, readStreak, readWeekGoal } from '@/db/schedule';
import { userBadges, users, workouts } from '@/db/schema';
import { getUser } from '@/db/user';
import type { FullWorkout } from '@/db/workouts';
import {
  BADGES,
  findEarned,
  progressOf,
  type Badge,
  type BadgeNumbers,
} from '@/lib/badges';
import { addDays, mondayOf, toDay, type Day } from '@/lib/date';
import { rankOf, type Rank } from '@/lib/ranks';
import { earnXp, levelOf, sumXp } from '@/lib/xp';

/**
 * Gives XP and badges to every finished workout that has none yet. Mostly that is the one you just
 * did. After an update of the app it can also be all the older ones.
 *
 * It never stops anything: your workout is already saved, and what fails now is made up for the
 * next time this runs.
 */
export function updateRewards() {
  try {
    for (const workout of getWorkoutsWithoutXp()) {
      db.transaction((tx) => giveXp(tx, workout));
      unlockBadges(workout.date, workout.endedAt!);
    }
    // A streak also grows on rest days, so a badge can be due without a workout.
    const now = new Date();
    unlockBadges(toDay(now), now);
  } catch (error) {
    console.error('Could not work out XP and badges:', error);
  }
}

// ───────────────────────── XP ─────────────────────────

function giveXp(tx: Transaction, workout: WorkoutSummary) {
  const { id, planDayId, startedAt, endedAt, isComeback, sets, records } = workout;
  const xpParts = earnXp({
    durationMs: endedAt!.getTime() - startedAt.getTime(),
    sets,
    planned: planDayId !== null,
    comeback: isComeback,
    records,
    goalReached: isGoalDue(tx, workout),
  });
  tx.update(workouts)
    .set({ xpParts, xp: sumXp(xpParts), changedAt: Date.now() })
    .where(eq(workouts.id, id))
    .run();

  const { total } = tx
    .select({ total: sql<number>`coalesce(sum(${workouts.xp}), 0)` })
    .from(workouts)
    .get()!;
  tx.update(users)
    .set({ xp: total, level: levelOf(total).level })
    .run();
}

/** The weekly goal pays once a week: with this workout you have enough, and no other got it. */
function isGoalDue(tx: Transaction, { date, startedAt }: WorkoutSummary): boolean {
  const monday = mondayOf(date);
  const week = tx
    .select({ xpParts: workouts.xpParts })
    .from(workouts)
    .where(
      and(
        isNotNull(workouts.endedAt),
        between(workouts.date, monday, addDays(monday, 6)),
        lte(workouts.startedAt, startedAt),
      ),
    )
    .all();
  const isPaid = week.some(({ xpParts }) => xpParts?.some((part) => part.for === 'weekly goal'));
  return !isPaid && week.length >= getWeeklyGoal(date);
}

// ───────────────────────── Badges ─────────────────────────

/** What counts for badges, on this day */
export function readBadgeNumbers(day: Day): BadgeNumbers {
  const { workouts: finished, comebacks, records } = getLifetime();
  const { done, goal } = readWeekGoal(day);
  return {
    workouts: finished,
    weeklyGoals: done >= goal ? 1 : 0,
    bestStreak: readStreak(day).streak.best,
    comebacks,
    records,
    groups: getUser().hadGroup ? 1 : 0,
  };
}

/** A badge you already have keeps its date, and nobody ever loses one. */
function unlockBadges(day: Day, unlockedAt: Date) {
  const rows = findEarned(readBadgeNumbers(day)).map((badgeId) => ({ badgeId, unlockedAt }));
  if (rows.length > 0) db.insert(userBadges).values(rows).onConflictDoNothing().run();
}

export type BadgeStatus = {
  badge: Badge;
  /** Null if you don't have it yet */
  unlockedAt: Date | null;
  /** How far you are towards the goal of the badge */
  done: number;
};

/** All badges, the ones you have and the ones to go. Unlocks what is due first. */
export function readBadges(): BadgeStatus[] {
  updateRewards();
  const numbers = readBadgeNumbers(toDay(new Date()));
  const rows = db.select().from(userBadges).all();
  return BADGES.map((badge) => ({
    badge,
    unlockedAt: rows.find(({ badgeId }) => badgeId === badge.id)?.unlockedAt ?? null,
    done: progressOf(badge, numbers),
  }));
}

/** The rank this workout brought you, if it is a new one. The first workout always unlocks one. */
export function getNewRank({ startedAt, xp }: FullWorkout): Rank | null {
  const before = db
    .select({ count: count(), xp: sql<number>`coalesce(sum(${workouts.xp}), 0)` })
    .from(workouts)
    .where(and(isNotNull(workouts.endedAt), lt(workouts.startedAt, startedAt)))
    .get()!;
  const rank = rankOf(levelOf(before.xp + xp).level, true);
  return rank === rankOf(levelOf(before.xp).level, before.count > 0) ? null : rank;
}

/**
 * The badges to show with a workout: everything since the one before it. So a badge from a rest day
 * in between gets its moment too.
 */
export function getNewBadges({ startedAt, endedAt }: FullWorkout): Badge[] {
  if (!endedAt) return [];
  const before = db
    .select({ endedAt: max(workouts.endedAt) })
    .from(workouts)
    .where(lt(workouts.startedAt, startedAt))
    .get()?.endedAt;
  const rows = db
    .select({ id: userBadges.badgeId })
    .from(userBadges)
    .where(
      and(
        gt(userBadges.unlockedAt, before ?? new Date(0)),
        lte(userBadges.unlockedAt, endedAt),
      ),
    )
    .all();
  return BADGES.filter((badge) => rows.some(({ id }) => id === badge.id));
}
