import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import { ExerciseListPage } from '@/components/ExerciseListPage';
import type { Exercise } from '@/db/schema';

/** The exercise library. */
export default function ExercisesScreen() {
  const router = useRouter();

  const open = useCallback(
    (exercise: Exercise) =>
      router.navigate({ pathname: '/exercises/[id]', params: { id: exercise.id } }),
    [router],
  );

  return <ExerciseListPage title="Exercises" onOpen={open} />;
}
