import { Redirect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { Button } from '@/components/Button';
import { ExerciseListPage } from '@/components/ExerciseListPage';
import type { Exercise } from '@/db/schema';
import { plural } from '@/lib/format';
import { addAndOpen } from '@/stores/logger';
import { useSession } from '@/stores/session';

/** Adds exercises to the workout you are doing. */
export default function AddToWorkoutScreen() {
  const router = useRouter();
  const exercises = useSession((state) => state.session?.exercises);
  const [chosen, setChosen] = useState<Exercise[]>([]);

  const takenIds = useMemo(
    () => new Set(exercises?.map(({ exercise }) => exercise.id)),
    [exercises],
  );
  const chosenIds = useMemo(() => new Set(chosen.map(({ id }) => id)), [chosen]);

  const toggle = useCallback(
    (exercise: Exercise) =>
      setChosen((current) =>
        current.some(({ id }) => id === exercise.id)
          ? current.filter(({ id }) => id !== exercise.id)
          : [...current, exercise],
      ),
    [],
  );

  const open = useCallback(
    ({ id }: Exercise) => router.navigate({ pathname: '/exercises/[id]', params: { id } }),
    [router],
  );

  if (!exercises) return <Redirect href="/" />;

  const add = () => {
    addAndOpen(chosen);
    router.back();
  };

  return (
    <ExerciseListPage
      title="Add Exercises"
      onOpen={open}
      onToggle={toggle}
      addedIds={chosenIds}
      takenIds={takenIds}
      bottom={
        <Button
          label={chosen.length === 0 ? 'Add to workout' : `Add ${plural(chosen.length, 'exercise')}`}
          disabled={chosen.length === 0}
          onPress={add}
        />
      }
    />
  );
}
