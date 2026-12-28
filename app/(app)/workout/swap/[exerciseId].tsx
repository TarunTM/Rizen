import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { AppText } from '@/components/AppText';
import { ExerciseListPage } from '@/components/ExerciseListPage';
import type { Exercise } from '@/db/schema';
import { muscleGroupOf } from '@/lib/muscles';
import { findExercise } from '@/lib/session';
import { swapAndOpen } from '@/stores/logger';
import { useSession } from '@/stores/session';

/** Choose another exercise, for example because the machine is taken. */
export default function SwapExerciseScreen() {
  const router = useRouter();
  const { exerciseId } = useLocalSearchParams<{ exerciseId: string }>();
  // As it was when the page opened. After the swap it is gone, while the page still slides away.
  const [session] = useState(() => useSession.getState().session);
  const old = session ? findExercise(session, exerciseId) : undefined;

  const takenIds = useMemo(
    () => new Set(session?.exercises.map(({ exercise }) => exercise.id)),
    [session],
  );

  const swap = useCallback(
    (exercise: Exercise) => {
      swapAndOpen(exerciseId, exercise);
      router.back();
    },
    [exerciseId, router],
  );

  const open = useCallback(
    ({ id }: Exercise) => router.navigate({ pathname: '/exercises/[id]', params: { id } }),
    [router],
  );

  if (!old) return <Redirect href="/" />;

  return (
    <ExerciseListPage
      title="Swap Exercise"
      top={
        <AppText color="textSecondary" style={{ textAlign: 'center' }}>
          Instead of {old.exercise.name}
        </AppText>
      }
      startGroup={muscleGroupOf(old.exercise.muscle)}
      onOpen={open}
      onToggle={swap}
      toggleLabel="Swap"
      takenIds={takenIds}
    />
  );
}
