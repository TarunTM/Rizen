import { useRouter } from 'expo-router';
import ArrowDown from 'lucide-react-native/icons/arrow-down';
import ArrowUp from 'lucide-react-native/icons/arrow-up';
import Check from 'lucide-react-native/icons/check';
import Trash2 from 'lucide-react-native/icons/trash-2';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { DayTabs } from '@/components/DayTabs';
import { Page } from '@/components/Page';
import { SetsCard } from '@/components/SetsCard';
import { Sheet, SheetButtons, SheetRow } from '@/components/Sheet';
import { StepProgress } from '@/components/StepProgress';
import {
  changeExercise,
  dayName,
  moveExercise,
  removeExercise,
  usedDays,
  type DraftExercise,
} from '@/lib/planDraft';
import { formatRest, REST_OPTIONS } from '@/lib/sets';
import { usePlanBuilder } from '@/stores/planBuilder';
import { screenPadding, spacing } from '@/theme';

/** Step 3: sets, reps, weight and rest for each exercise. */
export default function SetsStep() {
  const router = useRouter();
  const { planId, draft, day, dayIndex, setDayIndex, setDay, save } = usePlanBuilder();

  const days = usedDays(draft);
  const name = dayName(day, dayIndex);
  const firstEmptyDay = days.findIndex(({ exercises }) => exercises.length === 0);

  const [sheet, setSheet] = useState<'menu' | 'rest' | 'empty days' | null>(null);
  /** The exercise the menu or the rest times are about. Stays while the sheet slides away. */
  const [chosen, setChosen] = useState<DraftExercise | null>(null);
  const position = day.exercises.findIndex(({ exercise }) => exercise.id === chosen?.exercise.id);

  // Another day starts at the top, also if you had scrolled down before.
  const scroll = useRef<ScrollViewInstance>(null);
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [dayIndex]);

  const change = useCallback(
    (exerciseId: string, edit: (item: DraftExercise) => DraftExercise) =>
      setDay((current) => changeExercise(current, exerciseId, edit)),
    [setDay],
  );

  const open = useCallback(
    (exerciseId: string) =>
      router.navigate({
        pathname: '/plan/[id]/edit/exercise/[exerciseId]',
        params: { id: planId, exerciseId },
      }),
    [router, planId],
  );

  const openMenu = useCallback((item: DraftExercise) => {
    setChosen(item);
    setSheet('menu');
  }, []);

  const openRest = useCallback((item: DraftExercise) => {
    setChosen(item);
    setSheet('rest');
  }, []);

  const closeSheet = () => setSheet(null);

  // The menu stays open, so you can move an exercise several places.
  const move = (step: -1 | 1) => {
    if (chosen) setDay((current) => moveExercise(current, chosen.exercise.id, step));
  };

  const remove = () => {
    if (chosen) setDay((current) => removeExercise(current, chosen.exercise.id));
    closeSheet();
  };

  const chooseRest = (restSec: number) => {
    if (chosen) {
      change(chosen.exercise.id, (item) => ({ ...item, restSec }));
      setChosen({ ...chosen, restSec });
    }
    closeSheet();
  };

  const addExercises = (index: number) => {
    setDayIndex(index);
    closeSheet();
    router.dismissTo({ pathname: '/plan/[id]/edit/exercises', params: { id: planId } });
  };

  return (
    <Page
      title="Sets & Reps"
      top={
        <>
          <StepProgress step={3} total={3} name="Sets & Reps" />
          <View style={styles.days}>
            <DayTabs
              counts={days.map(({ exercises }) => exercises.length)}
              selected={dayIndex}
              onSelect={setDayIndex}
            />
          </View>
        </>
      }
      bottom={
        <Button
          label="Save Plan"
          icon={Check}
          onPress={() => (firstEmptyDay === -1 ? save() : setSheet('empty days'))}
        />
      }
    >
      <ScrollView
        ref={scroll}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <AppText variant="label" color="textSecondary" role="heading">
          {name}
        </AppText>

        {day.exercises.map((item) => (
          <SetsCard
            key={item.exercise.id}
            item={item}
            onChange={change}
            onOpen={open}
            onMenu={openMenu}
            onRest={openRest}
          />
        ))}

        {day.exercises.length === 0 ? (
          <View style={styles.empty}>
            <AppText color="textSecondary">This day has no exercises yet.</AppText>
            <Button
              label="Add exercises"
              variant="secondary"
              onPress={() => addExercises(dayIndex)}
            />
          </View>
        ) : null}
      </ScrollView>

      <Sheet
        open={sheet === 'menu'}
        onClose={closeSheet}
        title={chosen?.exercise.name ?? ''}
        text={
          position === -1 ? 'Removed' : `Exercise ${position + 1} of ${day.exercises.length}`
        }
      >
        <SheetRow
          label="Move up"
          icon={ArrowUp}
          disabled={position <= 0}
          repeat
          onPress={() => move(-1)}
        />
        <SheetRow
          label="Move down"
          icon={ArrowDown}
          disabled={position === day.exercises.length - 1}
          repeat
          onPress={() => move(1)}
        />
        <SheetRow label={`Remove from ${name}`} icon={Trash2} danger onPress={remove} />
      </Sheet>

      <Sheet
        open={sheet === 'rest'}
        onClose={closeSheet}
        title="Rest between sets"
        text={chosen?.exercise.name}
      >
        {REST_OPTIONS.map((seconds) => (
          <SheetRow
            key={seconds}
            label={formatRest(seconds)}
            selected={seconds === chosen?.restSec}
            onPress={() => chooseRest(seconds)}
          />
        ))}
      </Sheet>

      <Sheet
        open={sheet === 'empty days'}
        onClose={closeSheet}
        title="Some days are still empty"
        text="You can add exercises now, or save the plan and do it later."
      >
        <SheetButtons>
          <Button label="Add exercises" onPress={() => addExercises(firstEmptyDay)} />
          <Button
            label="Save anyway"
            variant="secondary"
            onPress={() => {
              closeSheet();
              save();
            }}
          />
        </SheetButtons>
      </Sheet>
    </Page>
  );
}

const styles = StyleSheet.create({
  days: {
    paddingTop: spacing.md,
  },
  content: {
    gap: spacing.ms,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    paddingHorizontal: screenPadding.page,
  },
  empty: {
    gap: spacing.md,
  },
});
