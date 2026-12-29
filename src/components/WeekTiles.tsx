import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { ChoiceTile } from '@/components/ChoiceTile';
import { countWorkoutDays, whyNotToggle } from '@/lib/planDraft';
import { DAYS_PER_WEEK, formatWeekdays, toWorkoutDays, WEEKDAYS } from '@/lib/week';
import { spacing } from '@/theme';

type DaysPerWeekProps = { restDays: number[]; onChoose: (count: number) => void };

/** 2 to 6 workouts a week */
export function DaysPerWeek({ restDays, onChoose }: DaysPerWeekProps) {
  const chosen = countWorkoutDays({ restDays });
  return (
    <View style={styles.numbers}>
      {DAYS_PER_WEEK.map((count) => (
        <ChoiceTile
          key={count}
          label={String(count)}
          aria-label={`${count} days per week`}
          square
          selected={count === chosen}
          onPress={() => onChoose(count)}
        />
      ))}
    </View>
  );
}

type RestDaysProps = {
  /** 0 = Monday to 6 = Sunday */
  restDays: number[];
  /** Only for a day that can change */
  onToggle: (weekday: number) => void;
};

/** Monday to Sunday, with your rest days selected, and what that means in words */
export function RestDays({ restDays, onToggle }: RestDaysProps) {
  /** Why the day you tapped didn't change. Gone as soon as something does. */
  const [hint, setHint] = useState<{ text: string; about: number[] } | null>(null);
  const why = hint?.about === restDays ? hint.text : null;

  const toggle = (weekday: number) => {
    const text = whyNotToggle({ restDays }, weekday);
    if (text) setHint({ text, about: restDays });
    else onToggle(weekday);
  };

  return (
    <>
      <View style={styles.weekdays}>
        {WEEKDAYS.map((name, weekday) => {
          const isRest = restDays.includes(weekday);
          return (
            <ChoiceTile
              key={name}
              label={name.charAt(0)}
              aria-label={`${name}, ${isRest ? 'rest day' : 'workout day'}`}
              square
              selected={isRest}
              onPress={() => toggle(weekday)}
            />
          );
        })}
      </View>
      <AppText color={why ? 'amber' : 'textSecondary'}>
        {why ?? `You train on ${formatWeekdays(toWorkoutDays(restDays))}`}
      </AppText>
    </>
  );
}

const styles = StyleSheet.create({
  numbers: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  weekdays: {
    flexDirection: 'row',
    // Seven in a row, so little space between them: each one stays wide enough for a thumb.
    gap: spacing.xs,
  },
});
