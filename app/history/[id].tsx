import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Page } from '@/components/Page';
import { PastExerciseCard } from '@/components/PastExerciseCard';
import { Tag } from '@/components/Tag';
import { WorkoutNumbers } from '@/components/WorkoutNumbers';
import { WorkoutReview } from '@/components/WorkoutReview';
import { getLoggedExercises, getWorkout, type FullWorkout } from '@/db/workouts';
import { formatDay, formatTime, toDay } from '@/lib/date';
import { screenPadding, spacing } from '@/theme';

/** One workout you did, set by set. */
export default function PastWorkoutScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [workout] = useState(() => getWorkout(id));

  return workout?.endedAt ? <PastWorkout workout={workout} /> : <Redirect href="/history" />;
}

function PastWorkout({ workout }: { workout: FullWorkout }) {
  const [exercises] = useState(() => getLoggedExercises(workout));

  return (
    <Page title="Workout">
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.heading}>
          <AppText variant="display" role="heading">
            {workout.name}
          </AppText>
          <AppText color="textSecondary">
            {formatDay(workout.date, toDay(new Date()))} · {formatTime(workout.startedAt)}
            {workout.xp > 0 ? ` · +${workout.xp} XP` : ''}
          </AppText>
          {workout.isComeback ? (
            <View style={styles.tag}>
              <Tag label="COMEBACK" />
            </View>
          ) : null}
        </View>

        <WorkoutNumbers workout={workout} exercises={exercises} />

        <View style={styles.section}>
          <AppText variant="label" color="textSecondary">
            What you did
          </AppText>
          {exercises.map((item) => (
            <PastExerciseCard key={item.exercise.id} item={item} />
          ))}
        </View>

        <WorkoutReview workout={workout} />
      </ScrollView>
    </Page>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.ml,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    paddingHorizontal: screenPadding.page,
  },
  heading: {
    gap: spacing.xs,
  },
  tag: {
    paddingTop: spacing.xs,
  },
  section: {
    gap: spacing.ms,
  },
});
