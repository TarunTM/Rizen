import { useRouter } from 'expo-router';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import Check from 'lucide-react-native/icons/check';
import PenLine from 'lucide-react-native/icons/pen-line';
import { useRef, useState, type ReactNode } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewInstance,
  type TextInputInstance,
} from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { ChoiceTile } from '@/components/ChoiceTile';
import { Page } from '@/components/Page';
import { StepProgress } from '@/components/StepProgress';
import { TextField } from '@/components/TextField';
import { GOALS, type Goal } from '@/db/schema';
import { capitalize } from '@/lib/format';
import {
  countWorkoutDays,
  dayName,
  setWorkoutDays,
  toggleRestDay,
  whyNotToggle,
} from '@/lib/planDraft';
import {
  formatWeekdays,
  MAX_WORKOUT_DAYS,
  MIN_WORKOUT_DAYS,
  toWorkoutDays,
  WEEKDAYS,
} from '@/lib/week';
import { usePlanBuilder } from '@/stores/planBuilder';
import { screenPadding, spacing } from '@/theme';

const DAY_CHOICES = Array.from(
  { length: MAX_WORKOUT_DAYS - MIN_WORKOUT_DAYS + 1 },
  (_, index) => MIN_WORKOUT_DAYS + index,
);

/** Step 1: name, goal and the days you train. */
export default function BasicsStep() {
  const router = useRouter();
  const { planId, draft, setDraft, source } = usePlanBuilder();

  const nameField = useRef<TextInputInstance>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const [nameMissing, setNameMissing] = useState(false);
  /** Why the weekday you tapped didn't change */
  const [restHint, setRestHint] = useState<string | null>(null);

  const workoutDays = countWorkoutDays(draft);
  // Days you filled in before choosing fewer days a week.
  const leftOut = draft.days
    .map((day, index) => ({ name: dayName(day, index), index, count: day.exercises.length }))
    .filter(({ index, count }) => index >= workoutDays && count > 0);

  const chooseGoal = (goal: Goal) => setDraft((current) => ({ ...current, goal }));

  const chooseDays = (count: number) => {
    setDraft((current) => setWorkoutDays(current, count));
    setRestHint(null);
  };

  const toggleDay = (weekday: number) => {
    setRestHint(whyNotToggle(draft, weekday));
    setDraft((current) => toggleRestDay(current, weekday));
  };

  const next = () => {
    if (draft.name.trim() === '') {
      setNameMissing(true);
      scroll.current?.scrollTo({ y: 0 });
      nameField.current?.focus();
      return;
    }
    router.push({ pathname: '/plan/[id]/edit/exercises', params: { id: planId } });
  };

  return (
    <Page
      title={source === 'new' ? 'New Plan' : 'Edit Plan'}
      top={<StepProgress step={1} total={3} name="Basics" />}
      bottom={<Button label="Next: Add Exercises" iconAfter={ArrowRight} onPress={next} />}
    >
      <ScrollView
        ref={scroll}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        {source === 'starter' ? (
          <Card outlined>
            <AppText color="textSecondary">
              You are making your own copy. The starter plan stays as it is.
            </AppText>
          </Card>
        ) : null}

        <Field label="Plan name">
          <TextField
            ref={nameField}
            label="Plan name"
            placeholder="e.g. My Push Pull Legs"
            icon={PenLine}
            value={draft.name}
            onChangeText={(name) => setDraft((current) => ({ ...current, name }))}
            autoCapitalize="words"
            maxLength={40}
            returnKeyType="done"
          />
          {nameMissing && draft.name.trim() === '' ? (
            <AppText color="amber">Give your plan a name first.</AppText>
          ) : null}
        </Field>

        <Field label="Goal">
          <View style={styles.goals}>
            {GOALS.map((goal) => (
              <ChoiceTile
                key={goal}
                label={capitalize(goal)}
                icon={Check}
                selected={draft.goal === goal}
                onPress={() => chooseGoal(goal)}
                style={styles.goal}
              />
            ))}
          </View>
        </Field>

        <Field label="Days per week">
          <View style={styles.numbers}>
            {DAY_CHOICES.map((count) => (
              <ChoiceTile
                key={count}
                label={String(count)}
                aria-label={`${count} days per week`}
                square
                selected={count === workoutDays}
                onPress={() => chooseDays(count)}
              />
            ))}
          </View>
          {leftOut.length > 0 ? (
            <AppText color="amber">
              {leftOut.map(({ name }) => name).join(' and ')} won&apos;t be saved with {workoutDays}{' '}
              days a week.
            </AppText>
          ) : null}
        </Field>

        <Field label="Rest days">
          <View style={styles.weekdays}>
            {WEEKDAYS.map((name, weekday) => {
              const isRest = draft.restDays.includes(weekday);
              return (
                <ChoiceTile
                  key={name}
                  label={name.charAt(0)}
                  aria-label={`${name}, ${isRest ? 'rest day' : 'workout day'}`}
                  square
                  selected={isRest}
                  onPress={() => toggleDay(weekday)}
                />
              );
            })}
          </View>
          <AppText color={restHint ? 'amber' : 'textSecondary'}>
            {restHint ?? `You train on ${formatWeekdays(toWorkoutDays(draft.restDays))}`}
          </AppText>
        </Field>
      </ScrollView>
    </Page>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.field}>
      <AppText variant="bodyStrong">{label}</AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingTop: 28,
    paddingBottom: spacing.lg,
    paddingHorizontal: screenPadding.page,
  },
  field: {
    gap: spacing.sm,
  },
  goals: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.ms,
  },
  goal: {
    // Two in a row: together with the gap, a third one doesn't fit.
    flexBasis: '40%',
  },
  numbers: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  weekdays: {
    flexDirection: 'row',
    gap: 6,
  },
});
