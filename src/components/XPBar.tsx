import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { ProgressBar } from '@/components/ProgressBar';
import { formatNumber } from '@/lib/format';
import { toProgress } from '@/lib/progress';
import { spacing, type ColorToken } from '@/theme';

type XPBarProps = {
  /** XP earned so far in this level */
  xp: number;
  /** XP this level needs */
  target: number;
  color?: ColorToken;
};

/** Bar with "3,250 / 4,500 XP" above it. */
export function XPBar({ xp, target, color = 'primary' }: XPBarProps) {
  const earned = formatNumber(xp);
  const needed = formatNumber(target);

  return (
    <View
      accessible
      role="progressbar"
      aria-label="XP to next level"
      aria-valuemin={0}
      aria-valuemax={target}
      aria-valuenow={xp}
      aria-valuetext={`${earned} of ${needed} XP`}
      style={styles.container}
    >
      <View style={styles.numbers}>
        <AppText variant="bodyStrong" color={color}>
          {earned}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          / {needed} XP
        </AppText>
      </View>
      <ProgressBar progress={toProgress(xp, target)} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  numbers: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },
});
