import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Pressable } from '@/components/Pressable';
import { ProgressBar } from '@/components/ProgressBar';
import { WeightLine } from '@/components/WeightLine';
import type { DailyNumbers } from '@/db/daily';
import { useStepCounter } from '@/health/stepCounter';
import { averageAt } from '@/lib/daily';
import type { Day } from '@/lib/date';
import { formatNumber } from '@/lib/format';
import { toProgress } from '@/lib/progress';
import { formatEstimate, formatWeight } from '@/lib/units';
import { useUnits } from '@/stores/units';
import { colors, radius, spacing } from '@/theme';

type DailyCardsProps = {
  numbers: DailyNumbers;
  today: Day;
  onWeight: () => void;
  onSteps: () => void;
};

/** Your weight and your steps, one below the other. Tap one to log today's number. */
export function DailyCards({ numbers, today, onWeight, onSteps }: DailyCardsProps) {
  const units = useUnits();
  const counter = useStepCounter((state) => state.status);
  const { weights, lastWeight, stepGoal } = numbers;
  // Your phone counts: early in the morning that is 0, not a number you still have to log.
  const steps = numbers.steps ?? (counter === 'on' ? 0 : null);
  const average = averageAt(weights, today);
  const weighedToday = lastWeight?.day === today;

  return (
    <View style={styles.cards}>
      <DailyCard
        label="Weight"
        value={lastWeight ? formatWeight(lastWeight.value, units) : null}
        unit={units}
        // Never a word about more or less: not everyone wants the same.
        note={
          weighedToday && average !== null
            ? `7-day avg ${formatEstimate(average, units)}`
            : undefined
        }
        onPress={onWeight}
      >
        {weights.length > 1 ? (
          <WeightLine
            weights={weights}
            today={today}
            days={LINE_DAYS}
            height={GRAPH_HEIGHT}
            // The number above the graph
            selected={lastWeight?.day}
          />
        ) : null}
      </DailyCard>

      <DailyCard
        label="Steps"
        value={steps === null ? null : formatNumber(steps)}
        note={steps === null ? undefined : `Goal ${formatNumber(stepGoal)}`}
        invite={counter === 'can connect' ? 'Count my steps' : undefined}
        onPress={onSteps}
      >
        <ProgressBar progress={toProgress(steps ?? 0, stepGoal)} />
      </DailyCard>
    </View>
  );
}

type DailyCardProps = {
  label: string;
  /** Null if there is nothing to show yet */
  value: string | null;
  unit?: string;
  note?: string;
  /** What the card says without a note */
  invite?: string;
  onPress: () => void;
  children: ReactNode;
};

function DailyCard({
  label,
  value,
  unit,
  note,
  invite = 'Log today',
  onPress,
  children,
}: DailyCardProps) {
  const number = value === null ? 'nothing yet' : [value, unit].filter(Boolean).join(' ');

  return (
    <Pressable
      role="button"
      aria-label={`${label}: ${number}. ${note ?? invite}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.heading}>
        <View style={styles.number}>
          <AppText variant="bodyStrong" color="textSecondary">
            {label}
          </AppText>
          <AppText
            variant="display"
            color={value === null ? 'textTertiary' : 'text'}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {value ?? '–'}
            {value !== null && unit ? (
              <AppText variant="bodyStrong" color="textSecondary">
                {' '}
                {unit}
              </AppText>
            ) : null}
          </AppText>
        </View>
        <AppText
          variant="captionStrong"
          color={note ? 'textSecondary' : 'text'}
          style={styles.note}
        >
          {note ?? invite}
        </AppText>
      </View>
      {children}
    </Pressable>
  );
}

const LINE_DAYS = 30;
const GRAPH_HEIGHT = 112;

const styles = StyleSheet.create({
  cards: {
    // Like the space between the other cards on Home
    gap: spacing.md,
  },
  card: {
    gap: spacing.ms,
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.md,
  },
  number: {
    flex: 1,
    gap: spacing.xs,
  },
  note: {
    // On the baseline of the big number
    paddingBottom: 6,
  },
  pressed: {
    opacity: 0.7,
  },
});
