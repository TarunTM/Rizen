import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { formatNumber } from '@/lib/format';
import { toProgress } from '@/lib/progress';
import { colors, radius, spacing } from '@/theme';

type XPBarProps = {
  /** XP earned so far in this level */
  xp: number;
  /** XP this level needs */
  target: number;
};

/** Lime bar with "3,250 / 4,500 XP" above it. */
export function XPBar({ xp, target }: XPBarProps) {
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
        <AppText variant="bodyStrong" color="primary">
          {earned}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          / {needed} XP
        </AppText>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${toProgress(xp, target) * 100}%` }]} />
      </View>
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
  track: {
    height: spacing.sm,
    overflow: 'hidden',
    borderRadius: radius.full,
    backgroundColor: colors.surface2,
  },
  fill: {
    height: '100%',
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
});
