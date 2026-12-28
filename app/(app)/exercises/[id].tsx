import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ExerciseDetails } from '@/components/ExerciseDetails';
import { getExercise } from '@/db/exercises';

/** One exercise from the library. */
export default function ExerciseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [exercise] = useState(() => getExercise(id));

  if (!exercise) return <Redirect href="/exercises" />;

  return <ExerciseDetails exercise={exercise} />;
}
