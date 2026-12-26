import { useRouter } from 'expo-router';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import { useCallback, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { DayHeader } from '@/components/DayHeader';
import { DayTabs } from '@/components/DayTabs';
import { ExerciseListPage } from '@/components/ExerciseListPage';
import { StepProgress } from '@/components/StepProgress';
import type { Exercise } from '@/db/schema';
import { plural } from '@/lib/format';
import { toggleExercise, usedDays } from '@/lib/planDraft';
import { usePlanBuilder } from '@/stores/planBuilder';
import { spacing } from '@/theme';

/** Step 2: choose the exercises of each day. */
export default function ExercisesStep() {
  const router = useRouter();
  const { planId, draft, day, dayIndex, setDayIndex, setDay } = usePlanBuilder();

  const count = day.exercises.length;
  const addedIds = useMemo(
    () => new Set(day.exercises.map(({ exercise }) => exercise.id)),
    [day.exercises],
  );

  const toggle = useCallback(
    (exercise: Exercise) => setDay((current) => toggleExercise(current, exercise)),
    [setDay],
  );

  const open = useCallback(
    (exercise: Exercise) =>
      router.navigate({
        pathname: '/plan/[id]/edit/exercise/[exerciseId]',
        params: { id: planId, exerciseId: exercise.id },
      }),
    [router, planId],
  );

  const next = () => router.navigate({ pathname: '/plan/[id]/edit/sets', params: { id: planId } });

  return (
    <ExerciseListPage
      title="Add Exercises"
      top={
        <>
          <StepProgress step={2} total={3} name="Exercises" />
          <View style={styles.days}>
            <DayTabs
              counts={usedDays(draft).map(({ exercises }) => exercises.length)}
              selected={dayIndex}
              onSelect={setDayIndex}
            />
            <DayHeader />
          </View>
        </>
      }
      bottom={
        <Button
          label="Next: Sets & Reps"
          // How many exercises the open day has
          count={count > 0 ? count : undefined}
          aria-label={`Next: Sets & Reps. This day has ${plural(count, 'exercise')}`}
          iconAfter={ArrowRight}
          onPress={next}
        />
      }
      onOpen={open}
      addedIds={addedIds}
      onToggle={toggle}
    />
  );
}

const styles = StyleSheet.create({
  days: {
    paddingTop: spacing.md,
  },
});
