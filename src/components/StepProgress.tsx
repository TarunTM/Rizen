import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, radius, spacing } from '@/theme';

type StepProgressProps = {
  /** Starts at 1 */
  step: number;
  total: number;
  name: string;
};

/** "Step 1 of 3" with the step's name and one bar for each step. */
export function StepProgress({ step, total, name }: StepProgressProps) {
  return (
    <View
      accessible
      role="progressbar"
      aria-label={`Step ${step} of ${total}: ${name}`}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={step}
      style={styles.container}
    >
      <View style={styles.names}>
        <AppText variant="captionStrong" color="textSecondary">
          Step {step} of {total}
        </AppText>
        <AppText variant="captionStrong" color="primary">
          {name}
        </AppText>
      </View>
      <View style={styles.bars}>
        {Array.from({ length: total }, (_, index) => (
          <View key={index} style={[styles.bar, index < step && styles.done]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
    paddingTop: spacing.sm,
  },
  names: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bars: {
    flexDirection: 'row',
    gap: 6,
  },
  bar: {
    flex: 1,
    height: 5,
    borderRadius: radius.full,
    backgroundColor: colors.surface2,
  },
  done: {
    backgroundColor: colors.primary,
  },
});
