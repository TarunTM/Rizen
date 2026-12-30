/**
 * What a workout is worth, from docs/PRD.md. A full week is 450 for everybody, however many workouts
 * your week has: they share `workouts`, and reaching the goal adds the rest. So a plan of 6 days is
 * never ahead of one with 3.
 */
export const XP = { workouts: 300, weeklyGoal: 150, record: 25, comeback: 75 } as const;

/** A workout without your plan gets this part of a planned one. */
const UNPLANNED = 0.6;

/** New PRs that earn something, in one week */
export const MAX_RECORDS = 3;

// Otherwise, starting and stopping a workout all day would be the fastest way to the next rank.
export const MIN_MINUTES = 10;
export const MIN_SETS = 3;

/** Something you got XP for. Saved with the workout, so new numbers never change your history. */
export type XpPart = {
  for: 'planned' | 'unplanned' | 'comeback' | 'records' | 'weekly goal';
  xp: number;
};

type Length = {
  durationMs: number;
  /** Ticked sets */
  sets: number;
};

type Kind = {
  /** A day of your plan. Otherwise it was an empty workout. */
  planned: boolean;
  comeback: boolean;
};

type FinishedWorkout = Length &
  Kind & {
    /** Exercises in which you broke a record */
    records: number;
  };

/** Your week before this workout */
export type WeekSoFar = {
  /** Your weekly goal, 2 to 6 */
  goal: number;
  /** The same, or less in your very first week if you started in the middle of it */
  target: number;
  /** Other days of this week with a workout that counts */
  days: number;
  /** An earlier workout of the same day counts already. */
  dayCounted: boolean;
  /** New PRs that earned XP this week */
  records: number;
  goalPaid: boolean;
  /** You had the XP for a comeback this month. */
  comebackPaid: boolean;
};

/** Long enough for your weekly goal, for XP and for the leaderboard */
export const isLongEnough = ({ durationMs, sets }: Length) =>
  durationMs >= MIN_MINUTES * 60_000 && sets >= MIN_SETS;

/** One of the workouts in your weekly goal */
export const workoutXp = (goal: number, planned: boolean) =>
  Math.round((XP.workouts / goal) * (planned ? 1 : UNPLANNED));

/** What you get for finishing it, whatever happens in between */
function basicXp({ planned, comeback }: Kind, week: WeekSoFar): XpPart[] {
  // One workout a day counts.
  if (week.dayCounted) return [];

  const parts: XpPart[] = [];
  // More than your goal is fine, but it can't put you ahead of somebody with fewer days.
  if (week.days < week.target) {
    parts.push({ for: planned ? 'planned' : 'unplanned', xp: workoutXp(week.goal, planned) });
  }
  if (comeback && !week.comebackPaid) parts.push({ for: 'comeback', xp: XP.comeback });
  return parts;
}

/** Empty if there is nothing to earn. The workout is still in your history. */
export function earnXp(workout: FinishedWorkout, week: WeekSoFar): XpPart[] {
  if (!isLongEnough(workout) || week.dayCounted) return [];

  const parts = basicXp(workout, week);
  const records = Math.min(workout.records, MAX_RECORDS - week.records);
  if (records > 0) parts.push({ for: 'records', xp: XP.record * records });
  if (!week.goalPaid && week.days + 1 >= week.target) {
    parts.push({ for: 'weekly goal', xp: XP.weeklyGoal });
  }
  return parts;
}

export const sumXp = (parts: XpPart[]) => parts.reduce((sum, { xp }) => sum + xp, 0);

/** Shown before you start. 0 if there is nothing left to earn. */
export const xpToEarn = (kind: Kind, week: WeekSoFar) => sumXp(basicXp(kind, week));
