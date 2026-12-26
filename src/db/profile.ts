import { getBestSets, getFirstDay, getLifetime } from '@/db/history';
import { getPlans } from '@/db/plans';
import { readBadges } from '@/db/rewards';
import { readStreak } from '@/db/schedule';
import { getUser } from '@/db/user';
import { toDay } from '@/lib/date';

/** Everything on Profile: who you are over time. Nothing in here is about today. */
export function readProfile() {
  const badges = readBadges();
  const { name, xp } = getUser();
  return {
    name,
    lifetimeXp: xp,
    firstDay: getFirstDay(),
    plan: getPlans().find(({ isCurrent }) => isCurrent),
    lifetime: getLifetime(),
    bestStreak: readStreak(toDay(new Date())).streak.best,
    badges,
    bestSets: getBestSets(),
  };
}

export type Lifetime = ReturnType<typeof getLifetime>;
