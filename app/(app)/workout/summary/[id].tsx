import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { LoggedExercises } from '@/components/LoggedExercises';
import { NewBadges } from '@/components/NewBadges';
import { NewRank } from '@/components/NewRank';
import { StatisticsCard } from '@/components/StatisticsCard';
import { SummaryProgress } from '@/components/SummaryProgress';
import { WorkoutNumbers } from '@/components/WorkoutNumbers';
import { WorkoutReview } from '@/components/WorkoutReview';
import { XpCard } from '@/components/XpCard';
import { getNewBadges, getNewRank } from '@/db/rewards';
import { readWeekGoal } from '@/db/schedule';
import { getUser } from '@/db/user';
import { getLoggedExercises, getWorkout, type FullWorkout } from '@/db/workouts';
import { formatDay, toDay } from '@/lib/date';
import { colors, screenPadding, spacing } from '@/theme';

/** What you see right after a workout. It is already saved, so leaving loses nothing. */
export default function SummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [workout] = useState(() => getWorkout(id));

  return workout?.endedAt ? <Summary workout={workout} /> : <Redirect href="/" />;
}

const readSummary = (workout: FullWorkout) => ({
  exercises: getLoggedExercises(workout),
  badges: getNewBadges(workout),
  newRank: getNewRank(workout),
  lifetimeXp: getUser().xp,
  week: readWeekGoal(workout.date),
});

function Summary({ workout }: { workout: FullWorkout }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [{ exercises, badges, newRank, lifetimeXp, week }] = useState(() => readSummary(workout));

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.page, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.heading}>
          <AppText variant="display" role="heading">
            Workout complete!
          </AppText>
          <AppText color="textSecondary">
            {workout.name} · {formatDay(workout.date, toDay(new Date()))}
          </AppText>
        </View>

        <WorkoutNumbers workout={workout} exercises={exercises} />
        {newRank ? <NewRank rank={newRank} /> : null}
        {badges.length > 0 ? <NewBadges badges={badges} /> : null}
        <XpCard parts={workout.xpParts ?? []} />
        <SummaryProgress lifetimeXp={lifetimeXp} earned={workout.xp} week={week} />

        <View style={styles.section}>
          <AppText variant="label" color="textSecondary">
            What you did
          </AppText>
          <Card outlined>
            <LoggedExercises exercises={exercises} />
          </Card>
          {exercises.some((item) => item.firstTime) ? (
            <AppText variant="caption" color="textSecondary">
              The first time sets the bar. Beat it next time for a PR.
            </AppText>
          ) : null}
        </View>

        <WorkoutReview workout={workout} />
        <StatisticsCard />
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: Math.max(insets.bottom, spacing.ml) }]}>
        <Button label="Done" onPress={() => router.dismissTo('/')} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    gap: spacing.ml,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    paddingHorizontal: screenPadding.page,
  },
  heading: {
    gap: spacing.xs,
  },
  section: {
    gap: spacing.ms,
  },
  bottom: {
    paddingTop: spacing.md,
    paddingHorizontal: screenPadding.page,
    borderTopWidth: 1,
    borderTopColor: colors.borderFaint,
    backgroundColor: colors.bg,
  },
});
