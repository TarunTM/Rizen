import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { PillButton } from '@/components/PillButton';
import { Pressable } from '@/components/Pressable';
import { ProgressBar } from '@/components/ProgressBar';
import { PlayIcon } from '@/components/SolidIcons';
import { Tag } from '@/components/Tag';
import type { PlanSummary } from '@/db/plans';
import { plural } from '@/lib/format';
import { planProgress } from '@/lib/planProgress';
import { toPercent } from '@/lib/progress';
import { glass, size, spacing } from '@/theme';

type CurrentPlanCardProps = {
  plan: PlanSummary;
  /** Index of the day that was finished last, null if none */
  lastDone: number | null;
  onOpen: () => void;
  /** "Start", or "Resume" during a workout */
  startLabel: string;
  onStart: () => void;
};

/** The plan you are following, how far you are, and the button to go on. */
export function CurrentPlanCard({
  plan,
  lastDone,
  onOpen,
  startLabel,
  onStart,
}: CurrentPlanCardProps) {
  const { progress } = planProgress(lastDone, plan.days.length);

  return (
    <View style={styles.card}>
      <Pressable
        role="button"
        onPress={onOpen}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <View style={styles.row}>
          <Tag label="Active" variant="active" />
          <AppText variant="caption" color="textTertiary">
            {toPercent(progress)}% complete
          </AppText>
        </View>
        <View>
          <AppText variant="title">{plan.name}</AppText>
          <AppText color="textSecondary">{plural(plan.daysPerWeek, 'day')} / week</AppText>
        </View>
      </Pressable>

      <View style={styles.row}>
        <View style={styles.bar}>
          <ProgressBar progress={progress} />
        </View>
        <View style={styles.start}>
          <PillButton label={startLabel} icon={PlayIcon} onPress={onStart} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    ...glass.card,
    paddingVertical: 18,
    paddingHorizontal: spacing.md,
  },
  main: {
    gap: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
  },
  bar: {
    flex: 1,
  },
  start: {
    // The button's invisible touch area may overlap the space around it.
    marginVertical: (size.pillHeight - size.tapTarget) / 2,
  },
  pressed: {
    opacity: 0.7,
  },
});
