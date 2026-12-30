import { getBestSets, getFirstDay, getLifetime } from '@/db/history';
import { getPlans } from '@/db/plans';
import { readBadges, readPastRanks, readRank } from '@/db/rewards';
import { readStreak } from '@/db/schedule';
import { getUser } from '@/db/user';
import { toDay } from '@/lib/date';

/** Everything on Profile: who you are over time. Nothing in here is about today. */
export function readProfile() {
  const badges = readBadges();
  const today = toDay(new Date());
  return {
    name: getUser().name,
    rank: readRank(today).rank,
    pastRanks: readPastRanks(today),
    firstDay: getFirstDay(),
    plan: getPlans().find(({ isCurrent }) => isCurrent),
    workouts: getLifetime().workouts,
    bestStreak: readStreak(today).streak.best,
    badges,
    bestSets: getBestSets(),
  };
}
