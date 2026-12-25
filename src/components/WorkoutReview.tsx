import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { NotesField } from '@/components/NotesField';
import { StarRating } from '@/components/StarRating';
import { reviewWorkout, type FullWorkout } from '@/db/workouts';
import { spacing } from '@/theme';

/** Stars and notes. Both are optional, and saved as soon as you change them. */
export function WorkoutReview({ workout }: { workout: FullWorkout }) {
  const [rating, setRating] = useState(workout.rating);
  const [notes, setNotes] = useState(workout.notes ?? '');

  return (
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
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.ms,
  },
});
