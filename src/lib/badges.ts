/** What badges count, over your whole time with the app */
export type BadgeNumbers = {
  workouts: number;
  /** 1 once you reached a weekly goal */
  weeklyGoals: number;
  /** The best streak ever, not the current one: a badge can't get further away again. */
  bestStreak: number;
  comebacks: number;
  records: number;
  /** Groups arrive in Phase 6. */
  groups: number;
};

type BadgeRule = {
  id: string;
  name: string;
  /** What to do for it, and what you did once you have it */
  task: string;
  counts: keyof BadgeNumbers;
  goal: number;
};

/** The 8 badges from docs/PRD.md. The ids are saved on the phone, so never change them. */
export const BADGES = [
  {
    id: 'first-rep',
    name: 'First Rep',
    task: 'Finish your first workout',
    counts: 'workouts',
    goal: 1,
  },
  {
    id: 'week-one',
    name: 'Week One',
    task: 'Reach your weekly goal for the first time',
    counts: 'weeklyGoals',
    goal: 1,
  },
  {
    id: 'iron-habit',
    name: 'Iron Habit',
    task: 'Keep a streak of 30 days',
    counts: 'bestStreak',
    goal: 30,
  },
  {
    id: 'comeback-kid',
    name: 'Comeback Kid',
    task: 'Finish your first Comeback workout',
    counts: 'comebacks',
    goal: 1,
  },
  {
    id: 'pr-hunter',
    name: 'PR Hunter',
    task: 'Set your first personal record',
    counts: 'records',
    goal: 1,
  },
  { id: 'ten-down', name: 'Ten Down', task: 'Finish 10 workouts', counts: 'workouts', goal: 10 },
  {
    id: 'fifty-strong',
    name: 'Fifty Strong',
    task: 'Finish 50 workouts',
    counts: 'workouts',
    goal: 50,
  },
  {
    id: 'crew-starter',
    name: 'Crew Starter',
    task: 'Create or join a group',
    counts: 'groups',
    goal: 1,
  },
] as const satisfies BadgeRule[];

export type Badge = (typeof BADGES)[number];
export type BadgeId = Badge['id'];

/** Every badge these numbers are enough for */
export function findEarned(numbers: BadgeNumbers): BadgeId[] {
  return BADGES.filter(({ counts, goal }) => numbers[counts] >= goal).map(({ id }) => id);
}

/** How far you are, never more than the goal: 7 of 10 */
export function progressOf({ counts, goal }: Badge, numbers: BadgeNumbers): number {
  return Math.min(numbers[counts], goal);
}
