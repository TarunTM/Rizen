import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { DailyCards } from '@/components/DailyCards';
import { HomeHeader } from '@/components/HomeHeader';
import { LastWorkoutCard } from '@/components/LastWorkoutCard';
import { RankCard } from '@/components/RankCard';
import { RecentRecords } from '@/components/RecentRecords';
import { ReminderSheet } from '@/components/ReminderSheet';
import { Screen } from '@/components/Screen';
import { Section } from '@/components/Section';
import { StreakBadge } from '@/components/StreakBadge';
import { StreakSheet } from '@/components/StreakSheet';
import { TodayCard } from '@/components/TodayCard';
import { WeekStrip } from '@/components/WeekStrip';
import { readDailyNumbers } from '@/db/daily';
import {
  getLastWorkout,
  getMusclesOf,
  getRecentRecords,
  getTimeBefore,
} from '@/db/history';
import { readRank } from '@/db/rewards';
import { readToday } from '@/db/today';
import { useDatabaseRead } from '@/db/useDatabaseRead';
import { getUser } from '@/db/user';
import { useStartWorkout } from '@/hooks/useStartWorkout';
import { formatComingDay, formatLongDay } from '@/lib/date';
import { greeting } from '@/lib/today';
import { useNotificationAccess } from '@/notifications/setup';
import { startEmpty, useSession } from '@/stores/session';
import { spacing } from '@/theme';

function readHome() {
  const today = readToday();
  const last = getLastWorkout();
  return {
    today,
    name: getUser().name,
    rank: readRank(today.today),
    daily: readDailyNumbers(today.today),
    greeting: greeting(new Date()),
    last: last && { workout: last, muscles: getMusclesOf(last.id), before: getTimeBefore(last) },
    records: getRecentRecords(3),
  };
}

/** What do I do today? */
export default function HomeScreen() {
  const router = useRouter();
  const { today, name, rank, daily, greeting, last, records } = useDatabaseRead(readHome);
  const session = useSession((state) => state.session);
  const { start } = useStartWorkout();
  const [sheet, setSheet] = useState<'streak' | 'reminders' | null>(null);
  const canAsk = useNotificationAccess((state) => state.access === 'can ask');

  const { newRestDaysFrom } = today;

  return (
    <Screen>
      <HomeHeader
        onSearch={() => router.navigate('/exercises')}
        onReminders={() => setSheet('reminders')}
        bellDot={canAsk}
      />

      <View style={styles.top}>
        <View style={styles.greeting}>
          <AppText color="textSecondary">
            {name ? `${greeting},` : formatLongDay(today.today)}
          </AppText>
          <AppText variant="display" role="heading" numberOfLines={1} adjustsFontSizeToFit>
            {name ?? greeting}
          </AppText>
        </View>
        <StreakBadge streak={today.streak} onPress={() => setSheet('streak')} />
      </View>

      <WeekStrip week={today.week} onPress={() => router.navigate('/history')} />
      {newRestDaysFrom ? (
        <AppText variant="caption" color="textSecondary">
          Your new rest days start {formatComingDay(newRestDaysFrom, today.today)}.
        </AppText>
      ) : null}

      <RankCard
        seasonXp={rank.seasonXp}
        rank={rank.rank}
        onPress={() => router.navigate('/ranks')}
      />

      <TodayCard
        today={today}
        session={session}
        onStart={start}
        onStartEmpty={() => {
          startEmpty();
          router.navigate('/workout');
        }}
        onChoosePlan={() => router.navigate('/plans')}
      />

      <DailyCards
        numbers={daily}
        today={today.today}
        onWeight={() => router.navigate('/weight')}
        onSteps={() => router.navigate('/steps')}
      />

      {last ? (
        <View style={styles.section}>
          <Section title="Last workout">
            <LastWorkoutCard
              {...last}
              today={today.today}
              onPress={() => router.navigate(`/history/${last.workout.id}`)}
            />
          </Section>
        </View>
      ) : null}

      {records.length > 0 ? (
        <View style={styles.section}>
          <Section title="Recent PRs">
            <RecentRecords
              records={records}
              today={today.today}
              onOpen={(id) => router.navigate(`/history/${id}`)}
            />
          </Section>
        </View>
      ) : null}

      <StreakSheet
        open={sheet === 'streak'}
        onClose={() => setSheet(null)}
        streak={today.streak}
        today={today.today}
      />
      <ReminderSheet open={sheet === 'reminders'} onClose={() => setSheet(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  greeting: {
    flex: 1,
  },
  /** A bit more space above a title than between two cards */
  section: {
    paddingTop: spacing.sm,
  },
});
