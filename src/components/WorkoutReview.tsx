import { useState } from 'react';

import { NotesField } from '@/components/NotesField';
import { Section } from '@/components/Section';
import { StarRating } from '@/components/StarRating';
import { reviewWorkout, type FullWorkout } from '@/db/workouts';

/** Stars and notes. Both are optional, and saved as soon as you change them. */
export function WorkoutReview({ workout }: { workout: FullWorkout }) {
  const [rating, setRating] = useState(workout.rating);
  const [notes, setNotes] = useState(workout.notes ?? '');

  return (
    <Section title="How did it feel?">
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
    </Section>
  );
}
