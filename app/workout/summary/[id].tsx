import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { LoggedExercises } from '@/components/LoggedExercises';
import { NotesField } from '@/components/NotesField';
import { StarRating } from '@/components/StarRating';
import { StatGrid } from '@/components/StatGrid';
import {
  getLoggedExercises,
  getWorkout,
  reviewWorkout,
  type FullWorkout,
} from '@/db/workouts';
import { formatDay, formatDuration, toDay } from '@/lib/date';
import { formatNumber, plural } from '@/lib/format';
import { colors, screenPadding, spacing } from '@/theme';

/** What you see right after a workout. It is already saved, so leaving loses nothing. */
export default function SummaryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [workout] = useState(() => getWorkout(id));

  return workout?.endedAt ? (
    <Summary workout={workout} endedAt={workout.endedAt} />
  ) : (
    <Redirect href="/" />
  );
}

function Summary({ workout, endedAt }: { workout: FullWorkout; endedAt: Date }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [exercises] = useState(() => getLoggedExercises(workout));
  const [rating, setRating] = useState(workout.rating);
  const [notes, setNotes] = useState(workout.notes ?? '');

  const records = exercises.filter((item) => item.records.length > 0).length;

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

        <StatGrid
          stats={[
            {
              label: 'Duration',
              value: formatDuration(endedAt.getTime() - workout.startedAt.getTime()),
              color: 'info',
            },
            { label: 'Volume', value: `${formatNumber(workout.volume)} kg`, color: 'primary' },
            { label: 'Sets', value: plural(workout.sets.length, 'set'), color: 'amber' },
            { label: 'PRs', value: `${records} new`, color: 'flame' },
          ]}
        />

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

        <View style={styles.section}>
          <AppText variant="label" color="textSecondary">
            How did it feel?
          </AppText>
          <StarRating
            value={rating}
            onChange={(value) => {
              setRating(value);
              reviewWorkout(workout.id, { rating: value });
            }}
          />
          <NotesField
            label="Notes"
            placeholder="Notes for next time (optional)"
            value={notes}
            onChange={(text) => {
              setNotes(text);
              reviewWorkout(workout.id, { notes: text.trim() || null });
            }}
          />
        </View>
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
