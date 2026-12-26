import Play from 'lucide-react-native/icons/play';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { PillButton } from '@/components/PillButton';
import { Pressable } from '@/components/Pressable';
import { ProgressBar } from '@/components/ProgressBar';
import { Tag } from '@/components/Tag';
import type { PlanSummary } from '@/db/plans';
import { plural } from '@/lib/format';
import { planProgress } from '@/lib/planProgress';
import { toPercent } from '@/lib/progress';
import { gradients, radius, size, spacing } from '@/theme';

type CurrentPlanCardProps = {
  plan: PlanSummary;
  /** Index of the day that was finished last, null if none */
  lastDone: number | null;
  onOpen: () => void;
  /** "Start", or "Resume" during a workout */
  startLabel: string;
  onStart: () => void;
};

/** The plan you are following, and which day comes next. */
export function CurrentPlanCard({
  plan,
  lastDone,
  onOpen,
  startLabel,
  onStart,
}: CurrentPlanCardProps) {
  const { next, progress } = planProgress(lastDone, plan.days.length);

  return (
    <View style={styles.card}>
      <Pressable
        role="button"
        onPress={onOpen}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}
      >
        <View style={styles.row}>
          <Tag label="ACTIVE" variant="active" />
          <AppText variant="captionStrong" color="textSecondary">
            Day {next + 1} of {plan.days.length}
          </AppText>
        </View>
        <View>
          <AppText variant="title">{plan.name}</AppText>
          <AppText color="textSecondary">{plural(plan.daysPerWeek, 'day')} / week</AppText>
        </View>
        <ProgressBar progress={progress} />
      </Pressable>

      <View style={styles.row}>
        <AppText variant="caption" color="textTertiary" style={styles.status}>
          {toPercent(progress)}% complete · Next: {plan.days[next]?.name}
        </AppText>
        <View style={styles.start}>
          <PillButton label={startLabel} icon={Play} solidIcon onPress={onStart} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 14,
    paddingVertical: 18,
    paddingHorizontal: spacing.md,
    borderRadius: radius.cardLarge,
    backgroundImage: gradients.currentPlan,
  },
  main: {
    gap: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.ms,
  },
  status: {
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
