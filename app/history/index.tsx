import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { MonthCalendar } from '@/components/MonthCalendar';
import { Page } from '@/components/Page';
import { WorkoutRow } from '@/components/WorkoutRow';
import { getFirstDay, getWorkoutsBetween } from '@/db/history';
import { useDatabaseRead } from '@/db/useDatabaseRead';
import { lastDayOf, monthOf } from '@/lib/calendar';
import { formatMonth, toDay } from '@/lib/date';
import { plural } from '@/lib/format';
import { screenPadding, spacing } from '@/theme';

/** Every workout you did, month by month. */
export default function HistoryScreen() {
  const router = useRouter();
  const [month, setMonth] = useState(() => monthOf(toDay(new Date())));

  const { today, firstDay, workouts } = useDatabaseRead(
    useCallback(
      () => ({
        today: toDay(new Date()),
        firstDay: getFirstDay(),
        workouts: getWorkoutsBetween(month, lastDayOf(month)),
      }),
      [month],
    ),
  );

  const open = (id: string) => router.navigate({ pathname: '/history/[id]', params: { id } });

  return (
    <Page title="History">
      <ScrollView contentContainerStyle={styles.content}>
        <MonthCalendar
          month={month}
          today={today}
          firstMonth={monthOf(firstDay ?? today)}
          trained={new Set(workouts.map(({ date }) => date))}
          onChangeMonth={setMonth}
          onOpenDay={(day) => open(workouts.find(({ date }) => date === day)!.id)}
        />

        <View style={styles.list}>
          <AppText variant="label" color="textSecondary" role="heading">
            {workouts.length > 0
              ? `${plural(workouts.length, 'workout')} in ${formatMonth(month)}`
              : formatMonth(month)}
          </AppText>
          {workouts.length > 0 ? (
            workouts.map((workout) => (
              <WorkoutRow key={workout.id} workout={workout} onPress={() => open(workout.id)} />
            ))
          ) : (
            <AppText color="textSecondary">
              {firstDay
                ? 'Nothing logged in this month.'
                : 'Every workout you finish shows up here.'}
            </AppText>
          )}
        </View>
      </ScrollView>
    </Page>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.ml,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    // The calendar is wider than other cards, so every day is big enough to tap.
    paddingHorizontal: screenPadding.tabCard,
  },
  list: {
    gap: spacing.ms,
    paddingHorizontal: screenPadding.page - screenPadding.tabCard,
  },
});
