/** What a workout is worth, from docs/PRD.md. We tune these numbers after the beta. */
export const XP = { planned: 100, unplanned: 60, comeback: 75, record: 25, weeklyGoal: 150 } as const;

/** More records than this in one workout earn nothing extra. */
export const MAX_RECORDS = 3;

// Otherwise, starting and stopping a workout all day would be the fastest way to the next level.
export const MIN_MINUTES = 10;
export const MIN_SETS = 3;

/** Something you got XP for. Saved with the workout, so new numbers never change your history. */
export type XpPart = {
  for: 'planned' | 'unplanned' | 'comeback' | 'records' | 'weekly goal';
  xp: number;
};

type FinishedWorkout = {
  durationMs: number;
  /** Ticked sets */
  sets: number;
  /** A day of your plan. Otherwise it was an empty workout. */
  planned: boolean;
  comeback: boolean;
  /** Exercises in which you broke a record */
  records: number;
  /** You reached your weekly goal, and didn't get the bonus for this week yet. */
  goalReached: boolean;
};

/** Empty if the workout was too short for XP. It still counts for your history and your week. */
export function earnXp(workout: FinishedWorkout): XpPart[] {
  const { durationMs, sets, planned, comeback, records, goalReached } = workout;
  if (durationMs < MIN_MINUTES * 60_000 || sets < MIN_SETS) return [];

  const parts: XpPart[] = [
    planned ? { for: 'planned', xp: XP.planned } : { for: 'unplanned', xp: XP.unplanned },
  ];
  if (comeback) parts.push({ for: 'comeback', xp: XP.comeback });
  if (records > 0) parts.push({ for: 'records', xp: XP.record * Math.min(records, MAX_RECORDS) });
  if (goalReached) parts.push({ for: 'weekly goal', xp: XP.weeklyGoal });
  return parts;
}

export const sumXp = (parts: XpPart[]) => parts.reduce((sum, { xp }) => sum + xp, 0);

/** What you get for finishing a workout, whatever else happens. Shown before you start. */
export const xpToEarn = ({ planned, comeback }: Pick<FinishedWorkout, 'planned' | 'comeback'>) =>
  (planned ? XP.planned : XP.unplanned) + (comeback ? XP.comeback : 0);

// ───────────────────────── Levels ─────────────────────────

export type Level = {
  level: number;
  /** Earned in this level so far */
  xp: number;
  /** What this level needs in total */
  target: number;
};

const xpNeededFor = (level: number) => 500 + 250 * (level - 1);

/** All XP you need to get to this level */
export function xpToReach(level: number): number {
  let total = 0;
  for (let before = 1; before < level; before += 1) total += xpNeededFor(before);
  return total;
}

/** Lifetime XP never goes down, so neither does your level. Each one needs 250 more than the last. */
export function levelOf(lifetimeXp: number): Level {
  let level = 1;
  let xp = lifetimeXp;
  while (xp >= xpNeededFor(level)) {
    xp -= xpNeededFor(level);
    level += 1;
  }
  return { level, xp, target: xpNeededFor(level) };
}
