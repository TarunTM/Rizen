import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import Plus from 'lucide-react-native/icons/plus';
import { useState } from 'react';

import { Button } from '@/components/Button';
import { ExerciseDetails } from '@/components/ExerciseDetails';
import { getExercise } from '@/db/exercises';
import { dayName, hasExercise, toggleExercise } from '@/lib/planDraft';
import { usePlanBuilder } from '@/stores/planBuilder';

/** One exercise, opened while you build a plan. You can add it to the open day right here. */
export default function BuilderExerciseScreen() {
  const router = useRouter();
  const { exerciseId } = useLocalSearchParams<{ exerciseId: string }>();
  const { planId, day, dayIndex, setDay } = usePlanBuilder();

  const [exercise] = useState(() => getExercise(exerciseId));
  // Read once, so the button doesn't change its text while the page slides away.
  const [added] = useState(() => hasExercise(day, exerciseId));

  if (!exercise) {
    return <Redirect href={{ pathname: '/plan/[id]/edit/exercises', params: { id: planId } }} />;
  }

  const toggle = () => {
    setDay((current) => toggleExercise(current, exercise));
    router.back();
  };

  return (
    <ExerciseDetails
      exercise={exercise}
      bottom={
        <Button
          label={`${added ? 'Remove from' : 'Add to'} ${dayName(day, dayIndex)}`}
          variant={added ? 'secondary' : 'primary'}
          icon={added ? undefined : Plus}
          onPress={toggle}
        />
      }
    />
  );
}
