import type { Day } from '@/lib/date';
import { fingerprint } from '@/lib/fingerprint';

/**
 * What your account keeps next to your workouts, in four parts. Each part travels alone, so a new
 * weight in the morning doesn't send all your plans again.
 */
export type AccountData = {
  profile: ProfileData;
  plans: PlansData;
  days: DayData[];
  badges: BadgeData[];
};
export type Part = keyof AccountData;

/** Plans come before the workouts that point to them. */
export const PARTS = ['profile', 'plans', 'days', 'badges'] as const satisfies Part[];

/** Not your XP and rank: those are added up from your workouts. */
export type ProfileData = {
  name: string | null;
  goal: string | null;
  experience: string | null;
  weeklyGoal: number | null;
  /** A week that keeps its goal although you changed it, see schema.ts */
  goalWeek: Day | null;
  goalOfWeek: number | null;
  units: string;
  stepGoal: number;
  reminderTime: string | null;
  nudges: boolean;
  character: string | null;
  hadGroup: boolean;
  /** You answered the first questions, so another phone doesn't ask again. */
  onboarded: boolean;
};

export type PlanData = {
  id: string;
  name: string;
  goal: string;
  source: string;
  restDays: number[];
  days: {
    id: string;
    name: string;
    exercises: {
      exerciseId: string;
      restSec: number;
      sets: { reps: number; weight: number | null }[];
    }[];
  }[];
};

export type PlansData = {
  /** The plan you follow. Can be a starter plan, which every phone has. */
  currentId: string | null;
  /** Only your own */
  plans: PlanData[];
  schedule: { from: Day; restDays: number[] | null }[];
};

export type DayData = {
  day: Day;
  weight: number | null;
  steps: number | null;
  stepsCounted: number | null;
};

export type BadgeData = { badgeId: string; unlockedAt: number };

/** The same for equal data. The server gives the fields back in another order. */
export function printOf(data: unknown): string {
  const text = JSON.stringify(data, (_, value: unknown) =>
    value && typeof value === 'object' && !Array.isArray(value)
      ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)))
      : value,
  );
  return `${text.length}:${fingerprint(text)}`;
}

/**
 * Brings together what is on this phone and what is in your account, when both have something new.
 * Things you noted are never dropped. Where only one can win, that is normally this phone. But the
 * `first` time you log in on a phone, it is your account.
 */
export function mergePart<P extends Part>(
  part: P,
  phone: AccountData[P],
  account: AccountData[P],
  first: boolean,
): AccountData[P] {
  return MERGE[part](phone, account, first);
}

const MERGE: {
  [P in Part]: (
    phone: AccountData[P],
    account: AccountData[P],
    first: boolean,
  ) => AccountData[P];
} = {
  profile: (phone, account, first) => {
    const [winner, other] = first ? [account, phone] : [phone, account];
    const kept = (account.goalWeek ?? '') > (phone.goalWeek ?? '') ? account : phone;
    return {
      ...winner,
      goalWeek: kept.goalWeek,
      goalOfWeek: kept.goalOfWeek,
      name: winner.name ?? other.name,
      goal: winner.goal ?? other.goal,
      experience: winner.experience ?? other.experience,
      // These can be missing in what an older version of the app sent.
      character: winner.character ?? other.character ?? null,
      hadGroup: phone.hadGroup || account.hadGroup,
      onboarded: phone.onboarded || (account.onboarded ?? false),
    };
  },

  plans: (phone, account, first) => {
    // Which plan you follow and its rest days belong together. The streak depends on them.
    const followed = first && account.schedule.length > 0 ? account : phone;
    const [winner, other] = first ? [account, phone] : [phone, account];
    const ids = new Set(winner.plans.map(({ id }) => id));
    return {
      currentId: followed.currentId,
      plans: [...winner.plans, ...other.plans.filter(({ id }) => !ids.has(id))],
      schedule: followed.schedule,
    };
  },

  days: (phone, account) => {
    const days = new Map(account.map((entry) => [entry.day, entry]));
    for (const mine of phone) {
      const theirs = days.get(mine.day);
      days.set(mine.day, {
        day: mine.day,
        weight: mine.weight ?? theirs?.weight ?? null,
        steps: mine.steps ?? theirs?.steps ?? null,
        stepsCounted: mine.stepsCounted ?? theirs?.stepsCounted ?? null,
      });
    }
    return [...days.values()].sort((a, b) => (a.day < b.day ? -1 : 1));
  },

  badges: (phone, account) => {
    const badges = new Map<string, number>();
    for (const { badgeId, unlockedAt } of [...phone, ...account]) {
      badges.set(badgeId, Math.min(unlockedAt, badges.get(badgeId) ?? Infinity));
    }
    return [...badges]
      .map(([badgeId, unlockedAt]) => ({ badgeId, unlockedAt }))
      .sort((a, b) => (a.badgeId < b.badgeId ? -1 : 1));
  },
};
