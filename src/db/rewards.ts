import { and, between, eq, gt, isNotNull, lt, lte, max, sql } from 'drizzle-orm';

import { db } from '@/db/client';
import {
  getCounted,
  getFirstDay,
  getLifetime,
  getWorkoutsBetween,
  getWorkoutsWithoutXp,
  type WorkoutSummary,
} from '@/db/history';
import { getWeeklyGoal, getWeekTarget, readStreak, readWeekGoal } from '@/db/schedule';
import { userBadges, workouts } from '@/db/schema';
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
import { pastSeasons, yourSeason, type Season } from '@/lib/season';
import { earnXp, sumXp, XP, type WeekSoFar, type XpPart } from '@/lib/xp';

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
      giveXp(workout);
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

function giveXp({ id, date, planDayId, startedAt, endedAt, ...workout }: WorkoutSummary) {
  const xpParts = earnXp(
    {
      durationMs: endedAt!.getTime() - startedAt.getTime(),
      sets: workout.sets,
      planned: planDayId !== null,
      comeback: workout.isComeback,
      records: workout.records,
    },
    readWeekSoFar(date, startedAt),
  );
  db.update(workouts)
    .set({ xpParts, xp: sumXp(xpParts), changedAt: Date.now() })
    .where(eq(workouts.id, id))
    .run();
}

/** What you did and earned in the week of this day, before this moment */
export function readWeekSoFar(day: Day, before = new Date()): WeekSoFar {
  const monday = mondayOf(day);
  const sunday = addDays(monday, 6);
  const counted = getCounted(monday, sunday)
    .filter(({ startedAt }) => startedAt < before)
    .map(({ date }) => date);

  const paid = getPaidParts(monday, sunday);
  const records = paid.filter((part) => part.for === 'records');
  return {
    goal: getWeeklyGoal(day),
    target: getWeekTarget(day),
    days: new Set(counted.filter((date) => date !== day)).size,
    dayCounted: counted.includes(day),
    records: sumXp(records) / XP.record,
    goalPaid: paid.some((part) => part.for === 'weekly goal'),
    comebackPaid: getPaidParts(`${day.slice(0, 7)}-01`, `${day.slice(0, 7)}-31`).some(
      (part) => part.for === 'comeback',
    ),
  };
}

/** Everything these workouts earned XP for */
const getPaidParts = (from: Day, to: Day): XpPart[] =>
  db
    .select({ xpParts: workouts.xpParts })
    .from(workouts)
    .where(and(isNotNull(workouts.endedAt), between(workouts.date, from, to)))
    .all()
    .flatMap(({ xpParts }) => xpParts ?? []);

// ───────────────────────── Ranks ─────────────────────────

/** XP of this season, up to this moment */
function readSeasonXp({ start, end }: Season, before?: Date): number {
  return db
    .select({ xp: sql<number>`coalesce(sum(${workouts.xp}), 0)` })
    .from(workouts)
    .where(
      and(
        isNotNull(workouts.endedAt),
        between(workouts.date, start, end),
        before && lt(workouts.startedAt, before),
      ),
    )
    .get()!.xp;
}

/** Your rank on this day, and the season it belongs to. It is added up from your workouts. */
export function readRank(day: Day) {
  const firstDay = getFirstDay();
  const season = yourSeason(day, firstDay);
  const seasonXp = readSeasonXp(season);
  return { season, seasonXp, rank: rankOf(seasonXp, firstDay !== null) };
}

export type SeasonRank = ReturnType<typeof readRank>;

/** The rank you ended each season with, the newest first. Not the ones without a workout. */
export function readPastRanks(today: Day): { season: Season; rank: Rank }[] {
  return pastSeasons(today, getFirstDay())
    .filter(({ start, end }) => getWorkoutsBetween(start, end).length > 0)
    .map((season) => ({ season, rank: rankOf(readSeasonXp(season), true)! }));
}

/** The rank this workout brought you, if it is a new one. The first workout always unlocks one. */
export function getNewRank({ date, startedAt, xp }: FullWorkout): Rank | null {
  const firstDay = getFirstDay();
  const xpBefore = readSeasonXp(yourSeason(date, firstDay), startedAt);
  const isFirst = !db
    .select({ id: workouts.id })
    .from(workouts)
    .where(and(isNotNull(workouts.endedAt), lt(workouts.startedAt, startedAt)))
    .limit(1)
    .get();
  const rank = rankOf(xpBefore + xp, true);
  return rank === rankOf(xpBefore, !isFirst) ? null : rank;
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
